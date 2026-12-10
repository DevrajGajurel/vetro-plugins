using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;

namespace UepLoader
{
    // Loads a static, non-PIE ARM ELF from memory and jumps to it.
    //
    // UEP checks execve() and file-backed PROT_EXEC mappings. This runs inside the
    // signed /usr/bin/dotnet (a managed assembly is data, not native code), reads the
    // ELF with File.ReadAllBytes, maps anonymous RWX memory at the ELF's link base,
    // copies the image, and jumps. The forked child loses the .NET runtime's low
    // mappings (dotnet itself and its heap sit inside the 0x10000..0x2710000 image
    // window), but by then it is executing the native thunk and the Go image only.
    internal static class Program
    {
        [DllImport("libc", SetLastError = true)]
        private static extern IntPtr mmap(IntPtr addr, UIntPtr length, int prot, int flags, int fd, IntPtr offset);

        [DllImport("libc", SetLastError = true)]
        private static extern int munmap(IntPtr addr, UIntPtr length);

        [DllImport("libc", SetLastError = true)]
        private static extern int fork();

        [DllImport("libc", SetLastError = true)]
        private static extern int waitpid(int pid, out int status, int options);

        [DllImport("libc", SetLastError = true)]
        private static extern int prctl(int option, UIntPtr arg2, UIntPtr arg3, UIntPtr arg4, UIntPtr arg5);

        [DllImport("libc")]
        private static extern void _exit(int status);

        [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
        private delegate void LoaderThunk(IntPtr job);

        private const int PROT_READ = 1, PROT_WRITE = 2, PROT_EXEC = 4;
        private const int MAP_PRIVATE = 2, MAP_ANONYMOUS = 0x20, MAP_FIXED = 0x10;
        private const uint TARGET_BASE = 0x10000;
        private const uint SAFE_MIN = 0x3000000; // above every ELF image we load
        private const uint STACK_SIZE = 0x200000;
        private const uint JOB_SIZE = 64;
        private const int PR_SET_PDEATHSIG = 1;
        private const int SIGTERM = 15;

        // 172 bytes of ARM EABI code: mmap2(MAP_FIXED at 0x10000), copy the file,
        // set sp, bx entry. Built from uep-loader/thunk.c, no relocations.
        private const string THUNK_B64 =
            "AMCg4QgQkOUBCKDjByCg4zIwoOMAQODjAFCg48BwoOMAAADvAQBw4xwAANoEEJzlAOCc5SEhsOEBAKDhBgAACgE4oOMOAKDhBECQ5AEgUuIEQIPk+///GgQAnOUDABDiCgAACgMQweMBOKDjAQBQ4wEg/ucDIOHnBAAACgEg3uUCAFDjASDB5QIA3hUCAMEVDACc5RAQnOUA0KDhEf8v4W8AoOMBcKDjAAAA7w==";

        private static IntPtr Ptr(uint addr)
        {
            return unchecked((IntPtr)(int)addr);
        }

        private static uint Addr(IntPtr p)
        {
            return unchecked((uint)(int)p);
        }

        private sealed class Stack
        {
            public IntPtr Mem;
            public uint Top;
            public uint Cur;

            public Stack(uint size)
            {
                Mem = AllocHigh(size, PROT_READ | PROT_WRITE);
                Top = Addr(Mem) + size;
                Cur = Top;
            }

            public uint Put(byte[] bytes)
            {
                Cur -= (uint)bytes.Length;
                if (Cur < Addr(Mem)) throw new Exception("stack overflow");
                Marshal.Copy(bytes, 0, Ptr(Cur), bytes.Length);
                return Cur;
            }

            public uint PutCString(byte[] raw)
            {
                byte[] z = new byte[raw.Length + 1];
                Buffer.BlockCopy(raw, 0, z, 0, raw.Length);
                return Put(z);
            }

            public uint PutCString(string s)
            {
                return PutCString(Encoding.UTF8.GetBytes(s));
            }
        }

        private static IntPtr AllocHigh(uint size, int prot)
        {
            IntPtr p = mmap(IntPtr.Zero, (UIntPtr)size, prot, MAP_PRIVATE | MAP_ANONYMOUS, -1, IntPtr.Zero);
            if (p == new IntPtr(-1))
                throw new Exception("mmap(" + size + ") failed, errno=" + Marshal.GetLastWin32Error());
            uint a = Addr(p);
            if (a < SAFE_MIN)
            {
                munmap(p, (UIntPtr)size);
                uint[] fixedAddrs = { 0x60000000, 0x50000000, 0x70000000, 0x40000000 };
                foreach (uint f in fixedAddrs)
                {
                    p = mmap(Ptr(f), (UIntPtr)size, prot, MAP_PRIVATE | MAP_ANONYMOUS | MAP_FIXED, -1, IntPtr.Zero);
                    if (p != new IntPtr(-1)) return p;
                }
                throw new Exception("no high mapping for " + size);
            }
            return p;
        }

        private static uint U32(byte[] b, int o)
        {
            return (uint)(b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24));
        }

        private static ushort U16(byte[] b, int o)
        {
            return (ushort)(b[o] | (b[o + 1] << 8));
        }

        private static uint AlignUp(uint v, uint a)
        {
            return (v + a - 1) & ~(a - 1);
        }

        private static byte[][] SplitNul(byte[] b)
        {
            List<byte[]> list = new List<byte[]>();
            int start = 0;
            for (int i = 0; i < b.Length; i++)
            {
                if (b[i] == 0)
                {
                    if (i > start)
                    {
                        byte[] item = new byte[i - start];
                        Buffer.BlockCopy(b, start, item, 0, item.Length);
                        list.Add(item);
                    }
                    start = i + 1;
                }
            }
            if (start < b.Length)
            {
                byte[] tail = new byte[b.Length - start];
                Buffer.BlockCopy(b, start, tail, 0, tail.Length);
                list.Add(tail);
            }
            return list.ToArray();
        }

        private static string Hex(byte[] bytes)
        {
            StringBuilder sb = new StringBuilder(bytes.Length * 2);
            for (int i = 0; i < bytes.Length; i++) sb.Append(bytes[i].ToString("x2"));
            return sb.ToString();
        }

        private static void AddEnv(List<byte[]> env, string name, string value)
        {
            env.Add(Encoding.GetEncoding(28591).GetBytes(name + "=" + value));
        }

        private static int Main(string[] args)
        {
            bool debug = Environment.GetEnvironmentVariable("UEP_LOADER_DEBUG") == "1";
            Action<string> dbg = s => { if (debug) Console.Error.WriteLine(s); };

            string expected = null;
            int argi = 0;
            if (args.Length >= 2 && args[0] == "--sha256")
            {
                expected = args[1].ToLowerInvariant();
                argi = 2;
            }
            if (args.Length <= argi)
            {
                Console.Error.WriteLine("usage: dotnet uep-loader.dll [--sha256 HEX] ELF [args...]");
                return 2;
            }

            string elfPath = args[argi];
            int elfArgc = args.Length - argi;
            byte[] elf = File.ReadAllBytes(elfPath);
            if (elf.Length < 52 || elf[0] != 0x7f || elf[1] != (byte)'E' || elf[2] != (byte)'L' || elf[3] != (byte)'F')
                throw new Exception("not an ELF file");
            if (elf[4] != 1 || elf[5] != 1)
                throw new Exception("not ELF32 little-endian");
            if (U16(elf, 18) != 40)
                throw new Exception("not ARM");
            if (U16(elf, 16) != 2)
                throw new Exception("not ET_EXEC");

            if (expected != null)
            {
                using (SHA256 sha = SHA256.Create())
                {
                    string got = Hex(sha.ComputeHash(elf));
                    if (got != expected)
                    {
                        Console.Error.WriteLine("sha256 mismatch: " + got + " != " + expected);
                        return 3;
                    }
                }
            }

            uint entry = U32(elf, 24);
            uint phoff = U32(elf, 28);
            ushort phentsize = U16(elf, 42);
            ushort phnum = U16(elf, 44);

            uint minV = uint.MaxValue, maxEnd = 0;
            for (int i = 0; i < phnum; i++)
            {
                int o = (int)phoff + i * phentsize;
                uint type = U32(elf, o);
                uint offset = U32(elf, o + 4);
                uint vaddr = U32(elf, o + 8);
                uint memsz = U32(elf, o + 20);
                if (type != 1) continue; // PT_LOAD
                if (vaddr - offset != TARGET_BASE)
                    throw new Exception("segment " + i + " is not at the expected 0x10000 delta");
                if (vaddr < minV) minV = vaddr;
                if (vaddr + memsz > maxEnd) maxEnd = vaddr + memsz;
            }
            if (minV != TARGET_BASE) throw new Exception("image base " + minV.ToString("x") + " is not 0x10000");
            uint mapSize = AlignUp(maxEnd - TARGET_BASE, 4096);
            if ((uint)elf.Length > mapSize) throw new Exception("ELF is larger than its memory image");

            dbg("elf=" + elfPath + " entry=0x" + entry.ToString("x") + " map=0x" + mapSize.ToString("x") + " file=" + elf.Length);

            // High buffers: source image, initial stack, job, code.
            IntPtr src = AllocHigh((uint)elf.Length, PROT_READ | PROT_WRITE);
            Marshal.Copy(elf, 0, src, elf.Length);

            Stack st = new Stack(STACK_SIZE);
            uint pathAddr = st.PutCString(elfPath);

            uint[] argvAddrs = new uint[elfArgc];
            argvAddrs[0] = pathAddr;
            for (int i = 1; i < elfArgc; i++) argvAddrs[i] = st.PutCString(args[argi + i]);

            byte[][] envRaw = SplitNul(File.ReadAllBytes("/proc/self/environ"));
            List<byte[]> env = new List<byte[]>();
            string godebug = null;
            for (int i = 0; i < envRaw.Length; i++)
            {
                string text = Encoding.GetEncoding(28591).GetString(envRaw[i]);
                if (text.StartsWith("GODEBUG=", StringComparison.Ordinal)) godebug = text.Substring(8);
                else if (text.StartsWith("NORDTV_LOADER_", StringComparison.Ordinal)) { /* replaced below */ }
                else env.Add(envRaw[i]);
            }
            if (string.IsNullOrEmpty(godebug)) godebug = "updatemaxprocs=0";
            else if (godebug.IndexOf("updatemaxprocs=", StringComparison.Ordinal) < 0) godebug += ",updatemaxprocs=0";
            AddEnv(env, "GODEBUG", godebug);
            AddEnv(env, "NORDTV_LOADER", "1");
            AddEnv(env, "NORDTV_LOADER_DLL", Assembly.GetExecutingAssembly().Location);
            if (expected != null) AddEnv(env, "NORDTV_LOADER_SHA256", expected);
            uint[] envAddrs = new uint[env.Count];
            for (int i = 0; i < env.Count; i++) envAddrs[i] = st.PutCString(env[i]);

            byte[] random = new byte[16];
            new Random().NextBytes(random);
            uint randomAddr = st.Put(random);

            uint platformAddr = st.PutCString("v7l");

            List<uint[]> aux = new List<uint[]>();
            byte[] auxv = File.ReadAllBytes("/proc/self/auxv");
            for (int i = 0; i + 8 <= auxv.Length; i += 8)
            {
                uint type = U32(auxv, i);
                uint val = U32(auxv, i + 4);
                if (type == 0) break;
                if (type == 3) val = TARGET_BASE + phoff;       // AT_PHDR
                else if (type == 4) val = phentsize;            // AT_PHENT
                else if (type == 5) val = phnum;                // AT_PHNUM
                else if (type == 7) val = 0;                    // AT_BASE
                else if (type == 9) val = entry;                // AT_ENTRY
                else if (type == 15) val = platformAddr;        // AT_PLATFORM
                else if (type == 25) val = randomAddr;          // AT_RANDOM
                else if (type == 31) val = pathAddr;            // AT_EXECFN
                aux.Add(new uint[] { type, val });
            }
            aux.Add(new uint[] { 0, 0 }); // AT_NULL

            int argc = elfArgc;
            int envc = envAddrs.Length;
            int auxc = aux.Count;
            uint arraysSize = (uint)(4 + 4 * argc + 4 + 4 * envc + 4 + 8 * auxc);
            st.Cur &= ~7u;
            uint sp = st.Cur - arraysSize;
            sp &= ~7u;
            if (sp < Addr(st.Mem)) throw new Exception("stack too small");

            uint p = sp;
            Marshal.WriteInt32(Ptr(p), argc); p += 4;
            for (int i = 0; i < argc; i++) { Marshal.WriteInt32(Ptr(p), unchecked((int)argvAddrs[i])); p += 4; }
            Marshal.WriteInt32(Ptr(p), 0); p += 4;
            for (int i = 0; i < envc; i++) { Marshal.WriteInt32(Ptr(p), unchecked((int)envAddrs[i])); p += 4; }
            Marshal.WriteInt32(Ptr(p), 0); p += 4;
            for (int i = 0; i < auxc; i++)
            {
                Marshal.WriteInt32(Ptr(p), unchecked((int)aux[i][0])); p += 4;
                Marshal.WriteInt32(Ptr(p), unchecked((int)aux[i][1])); p += 4;
            }

            IntPtr job = AllocHigh(JOB_SIZE, PROT_READ | PROT_WRITE);
            Marshal.WriteInt32(IntPtr.Add(job, 0), unchecked((int)Addr(src)));
            Marshal.WriteInt32(IntPtr.Add(job, 4), elf.Length);
            Marshal.WriteInt32(IntPtr.Add(job, 8), unchecked((int)mapSize));
            Marshal.WriteInt32(IntPtr.Add(job, 12), unchecked((int)sp));
            Marshal.WriteInt32(IntPtr.Add(job, 16), unchecked((int)entry));

            byte[] thunk = Convert.FromBase64String(THUNK_B64);
            IntPtr code = AllocHigh(4096, PROT_READ | PROT_WRITE | PROT_EXEC);
            Marshal.Copy(thunk, 0, code, thunk.Length);
            LoaderThunk fn = (LoaderThunk)Marshal.GetDelegateForFunctionPointer(code, typeof(LoaderThunk));

            dbg("src=0x" + Addr(src).ToString("x") + " sp=0x" + sp.ToString("x") + " job=0x" + Addr(job).ToString("x") + " code=0x" + Addr(code).ToString("x") + " thunk=" + thunk.Length);

            int pid = fork();
            if (pid == 0)
            {
                // If the loader parent dies (start timeout, shard stop), terminate the Go child too.
                prctl(PR_SET_PDEATHSIG, (UIntPtr)SIGTERM, UIntPtr.Zero, UIntPtr.Zero, UIntPtr.Zero);
                fn(job);
                _exit(127);
            }
            if (pid < 0) throw new Exception("fork failed, errno=" + Marshal.GetLastWin32Error());

            int status;
            int waited = waitpid(pid, out status, 0);
            dbg("child_pid=" + pid + " waitpid=" + waited + " status=" + status);
            if (waited != pid) return 3;
            if ((status & 0x7f) == 0) return (status >> 8) & 0xff;
            dbg("child killed by signal " + (status & 0x7f));
            return 128 + (status & 0x7f);
        }
    }
}
