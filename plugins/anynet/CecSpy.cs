// cecspy: the HDMI-CEC log of the anynet Shard. Follows Samsung's hdmicec-service with ptrace and prints what it reads
// from and writes to /dev/micom-cec, the TV's CEC micom. It never writes to the device and never changes the service's
// memory or registers: it only reads them while the service is stopped at a system call.
//
//   dotnet cecspy.dll spy SECONDS KEEPALIVE   follow hdmicec-service for at most SECONDS (1-3600); stop at once when
//                                              the KEEPALIVE file was not touched for 15 s, on SIGTERM or Ctrl-C
//   dotnet cecspy.dll --check-platform        exit 0 on 32-bit ARM, 2 elsewhere (the register layout is ARM EABI)
//   dotnet cecspy.dll --self-test             check the system-call decoding on built-in register sets
//
// Output, one line each: "HH:mm:ss.fff TX|RX <thread> [<length>] AA:BB:..", plus "# ..." lines at start and end.
// TX = bytes hdmicec-service wrote to the micom, RX = bytes it read from it.
//
// Why ptrace: the micom driver (cec-wt61p807 in tztv-micom.ko) keeps one read queue and wakes one reader, so a second
// reader of /dev/micom-cec would take frames away from the TV. Following the service's own reads takes nothing.
// If cecspy dies, the kernel detaches it and the service runs on as before.
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class Libc
{
    [DllImport("libc.so.6", SetLastError = true)] public static extern int ptrace(int request, int pid, IntPtr addr, IntPtr data);
    [DllImport("libc.so.6", SetLastError = true)] public static extern int ptrace(int request, int pid, IntPtr addr, int[] data);
    [DllImport("libc.so.6", SetLastError = true)] public static extern int ptrace(int request, int pid, IntPtr addr, out uint data);
    [DllImport("libc.so.6", SetLastError = true)] public static extern int waitpid(int pid, out int status, int options);
    [DllImport("libc.so.6", SetLastError = true)] public static extern int readlink(string path, byte[] buf, int size);
    [DllImport("libc.so.6", SetLastError = true)] public static extern int kill(int pid, int sig);
}

static class CecSpy
{
    const int PTRACE_PEEKDATA = 2, PTRACE_GETREGS = 12, PTRACE_SYSCALL = 24, PTRACE_DETACH = 17;
    const int PTRACE_GETEVENTMSG = 0x4201, PTRACE_SEIZE = 0x4206, PTRACE_INTERRUPT = 0x4207;
    const int PTRACE_O_TRACESYSGOOD = 1, PTRACE_O_TRACECLONE = 8;
    const int PTRACE_EVENT_CLONE = 3, PTRACE_EVENT_STOP = 128;
    const int __WALL = 0x40000000, EINTR = 4, SIGTRAP = 5, SIGCONT = 18;
    const int SYS_READ = 3, SYS_WRITE = 4;          // ARM EABI
    const int MAX_DUMP = 64;
    const string SERVICE = "hdmicec-service", DEVICE = "/dev/micom-cec";

    static volatile bool stopRequested;
    static volatile int servicePid;
    static readonly ManualResetEventSlim finished = new ManualResetEventSlim(false);

    static int Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--check-platform") return CheckPlatform() ? 0 : 2;
        if (args.Length == 1 && args[0] == "--self-test") return SelfTest();
        if (args.Length == 3 && args[0] == "spy" && int.TryParse(args[1], out int seconds) && seconds >= 1 && seconds <= 3600)
        {
            if (!CheckPlatform()) return 2;
            return Spy(seconds, args[2]);
        }
        Console.Error.WriteLine("usage: cecspy spy SECONDS KEEPALIVE | --check-platform | --self-test");
        return 2;
    }

    static bool CheckPlatform()
    {
        bool ok = IntPtr.Size == 4 && BitConverter.IsLittleEndian && RuntimeInformation.ProcessArchitecture == Architecture.Arm;
        if (!ok) Console.Error.WriteLine("cecspy runs on 32-bit little-endian ARM only (this is " + RuntimeInformation.ProcessArchitecture + ")");
        return ok;
    }

    sealed class Thread_ { public bool Attached = true; public int Nr = -1, A0, A1, A2; }

    // What one syscall stop means for the log. ARM pt_regs: r7 = syscall number, r12 (ip) = 0 at entry / 1 at exit,
    // r0 = return value at exit, index 17 = ORIG_r0 (the first argument). Returns null when there is nothing to log.
    internal sealed class Hit { public string Dir; public int Addr, Len; }

    internal static Hit Decode(int[] regs, ref int nr, ref int a0, ref int a1, ref int a2, int fd)
    {
        bool exit = regs[12] == 1;
        if (!exit)
        {
            nr = regs[7]; a0 = regs[0]; a1 = regs[1]; a2 = regs[2];
            return nr == SYS_WRITE && a0 == fd && a2 > 0 ? new Hit { Dir = "TX", Addr = a1, Len = a2 } : null;
        }
        int n = regs[7], argFd = regs[17], buf = nr == n ? a1 : regs[1], ret = regs[0];
        nr = -1;
        return n == SYS_READ && argFd == fd && ret > 0 ? new Hit { Dir = "RX", Addr = buf, Len = ret } : null;
    }

    static int Spy(int seconds, string keepalive)
    {
        int pid = FindPid(SERVICE);
        if (pid <= 0) { Console.WriteLine("# " + SERVICE + " is not running"); return 1; }
        int cecFd = FindFd(pid, DEVICE);
        if (cecFd < 0) { Console.WriteLine("# " + SERVICE + " has no " + DEVICE + " open"); return 1; }

        servicePid = pid;
        Console.CancelKeyPress += (s, e) => { e.Cancel = true; RequestStop(); };
        AppDomain.CurrentDomain.ProcessExit += (s, e) => { RequestStop(); finished.Wait(5000); };

        var threads = new Dictionary<int, Thread_>();
        foreach (var dir in Directory.GetDirectories("/proc/" + pid + "/task"))
        {
            int tid = int.Parse(Path.GetFileName(dir));
            if (Libc.ptrace(PTRACE_SEIZE, tid, IntPtr.Zero, (IntPtr)(PTRACE_O_TRACESYSGOOD | PTRACE_O_TRACECLONE)) != 0)
            {
                Console.WriteLine("# seize " + tid + " failed, errno " + Marshal.GetLastWin32Error());
                continue;
            }
            Libc.ptrace(PTRACE_INTERRUPT, tid, IntPtr.Zero, IntPtr.Zero);
            threads[tid] = new Thread_();
        }
        if (threads.Count == 0) { finished.Set(); return 1; }
        Console.WriteLine("# " + SERVICE + " pid " + pid + ", fd " + cecFd + ", " + threads.Count + " threads, at most " + seconds + " s");
        Console.Out.Flush();

        // The deadline and the keepalive are checked once a second by a watchdog thread; the loop below blocks in waitpid
        // and runs only when a thread of the service stops. All ptrace requests stay on this thread (the tracer).
        DateTime deadline = DateTime.UtcNow.AddSeconds(seconds);
        var watchdog = new Thread(() =>
        {
            while (!stopRequested)
            {
                Thread.Sleep(1000);
                bool stale;
                try { stale = DateTime.UtcNow - File.GetLastWriteTimeUtc(keepalive) > TimeSpan.FromSeconds(15); }
                catch { stale = true; }
                if (stale || DateTime.UtcNow > deadline) RequestStop();
            }
        }) { IsBackground = true, Name = "watchdog" };
        watchdog.Start();
        bool interruptSent = false;
        var regs = new int[18];

        while (AnyAttached(threads))
        {
            if (!interruptSent && stopRequested)
            {
                // Every thread is stopped so it can be detached (PTRACE_DETACH needs a ptrace-stop).
                foreach (var kv in threads) if (kv.Value.Attached) Libc.ptrace(PTRACE_INTERRUPT, kv.Key, IntPtr.Zero, IntPtr.Zero);
                interruptSent = true;
            }

            int t = Libc.waitpid(-1, out int status, __WALL);
            if (t < 0)
            {
                if (Marshal.GetLastWin32Error() == EINTR) continue;
                break;
            }
            if (!threads.TryGetValue(t, out var th)) th = threads[t] = new Thread_();

            if ((status & 0x7f) != 0x7f) { th.Attached = false; continue; }   // the thread exited or was killed
            int sig = (status >> 8) & 0xff, ev = (status >> 16) & 0xffff;

            if (interruptSent)
            {
                // Our own wake-up SIGCONT is not passed on; any other pending signal is.
                int pass = (sig == 0x85 || sig == SIGTRAP || sig == SIGCONT || ev != 0) ? 0 : sig;
                Libc.ptrace(PTRACE_DETACH, t, IntPtr.Zero, (IntPtr)pass);
                th.Attached = false;
                continue;
            }

            int resumeSig = 0;
            if (sig == 0x85)            // syscall stop (SIGTRAP | 0x80)
            {
                if (Libc.ptrace(PTRACE_GETREGS, t, IntPtr.Zero, regs) == 0)
                {
                    var hit = Decode(regs, ref th.Nr, ref th.A0, ref th.A1, ref th.A2, cecFd);
                    if (hit != null) Log(hit.Dir, t, Peek(t, hit.Addr, hit.Len), hit.Len);
                }
            }
            else if (ev == PTRACE_EVENT_CLONE)
            {
                Libc.ptrace(PTRACE_GETEVENTMSG, t, IntPtr.Zero, out uint child);
                if (!threads.ContainsKey((int)child)) threads[(int)child] = new Thread_();
            }
            else if (ev == PTRACE_EVENT_STOP || (sig == SIGTRAP && ev != 0)) { /* interrupt or event stop */ }
            else if (sig == SIGCONT && stopRequested) { /* our wake-up: swallowed, the next turn detaches */ }
            else resumeSig = sig;       // a real signal for the service: deliver it

            Libc.ptrace(PTRACE_SYSCALL, t, IntPtr.Zero, (IntPtr)resumeSig);
        }
        Console.WriteLine("# detached");
        Console.Out.Flush();
        finished.Set();
        return 0;
    }

    // Ends the run: the flag, then a SIGCONT to the service (harmless: it is not stopped) so the tracer's blocking waitpid
    // returns at once and the loop detaches every thread.
    static void RequestStop()
    {
        if (stopRequested) return;
        stopRequested = true;
        if (servicePid > 0) Libc.kill(servicePid, SIGCONT);
    }

    static bool AnyAttached(Dictionary<int, Thread_> threads)
    {
        foreach (var th in threads.Values) if (th.Attached) return true;
        return false;
    }

    static byte[] Peek(int tid, int addr, int len)
    {
        len = Math.Max(0, Math.Min(len, MAX_DUMP));
        var data = new byte[len];
        for (int off = 0; off < len; off += 4)
        {
            int word = Libc.ptrace(PTRACE_PEEKDATA, tid, (IntPtr)(addr + off), IntPtr.Zero);
            var b = BitConverter.GetBytes(word);
            for (int i = 0; i < 4 && off + i < len; i++) data[off + i] = b[i];
        }
        return data;
    }

    static void Log(string dir, int tid, byte[] data, int fullLen)
    {
        Console.WriteLine(DateTime.Now.ToString("HH:mm:ss.fff") + " " + dir + " " + tid + " [" + fullLen + "] " + Hex(data));
        Console.Out.Flush();
    }

    internal static string Hex(byte[] data)
    {
        var sb = new StringBuilder();
        for (int i = 0; i < data.Length; i++) { if (i > 0) sb.Append(':'); sb.Append(data[i].ToString("X2")); }
        return sb.ToString();
    }

    static int FindPid(string comm)
    {
        foreach (var dir in Directory.GetDirectories("/proc"))
        {
            if (!int.TryParse(Path.GetFileName(dir), out int pid)) continue;
            try { if (File.ReadAllText(dir + "/comm").Trim() == comm) return pid; } catch { }
        }
        return -1;
    }

    static int FindFd(int pid, string target)
    {
        var buf = new byte[256];
        foreach (var link in Directory.GetFiles("/proc/" + pid + "/fd"))
        {
            int n = Libc.readlink(link, buf, buf.Length);
            if (n > 0 && Encoding.ASCII.GetString(buf, 0, n) == target && int.TryParse(Path.GetFileName(link), out int fd)) return fd;
        }
        return -1;
    }

    // Register sets as the kernel reports them for hdmicec-service writing 04 0F 86 31 30 to fd 32 and reading 4 bytes.
    static int SelfTest()
    {
        int nr = -1, a0 = 0, a1 = 0, a2 = 0, failures = 0;
        void Expect(bool ok, string what) { if (!ok) { failures++; Console.Error.WriteLine("FAIL " + what); } }

        var writeEntry = new int[18]; writeEntry[7] = SYS_WRITE; writeEntry[0] = 32; writeEntry[1] = 0x1000; writeEntry[2] = 5; writeEntry[12] = 0;
        var hit = Decode(writeEntry, ref nr, ref a0, ref a1, ref a2, 32);
        Expect(hit != null && hit.Dir == "TX" && hit.Addr == 0x1000 && hit.Len == 5, "write entry on the micom fd is TX");
        var writeExit = new int[18]; writeExit[7] = SYS_WRITE; writeExit[0] = 5; writeExit[17] = 32; writeExit[12] = 1;
        Expect(Decode(writeExit, ref nr, ref a0, ref a1, ref a2, 32) == null, "write exit is not logged twice");

        var readEntry = new int[18]; readEntry[7] = SYS_READ; readEntry[0] = 32; readEntry[1] = 0x2000; readEntry[2] = 64; readEntry[12] = 0;
        Expect(Decode(readEntry, ref nr, ref a0, ref a1, ref a2, 32) == null, "read entry is not logged");
        var readExit = new int[18]; readExit[7] = SYS_READ; readExit[0] = 4; readExit[1] = 0x2000; readExit[17] = 32; readExit[12] = 1;
        hit = Decode(readExit, ref nr, ref a0, ref a1, ref a2, 32);
        Expect(hit != null && hit.Dir == "RX" && hit.Addr == 0x2000 && hit.Len == 4, "read exit with data is RX");

        var otherFd = new int[18]; otherFd[7] = SYS_WRITE; otherFd[0] = 7; otherFd[2] = 3; otherFd[12] = 0;
        Expect(Decode(otherFd, ref nr, ref a0, ref a1, ref a2, 32) == null, "another fd is ignored");
        var failedRead = new int[18]; failedRead[7] = SYS_READ; failedRead[0] = -4; failedRead[17] = 32; failedRead[12] = 1;
        Expect(Decode(failedRead, ref nr, ref a0, ref a1, ref a2, 32) == null, "an interrupted read is ignored");

        Expect(Hex(new byte[] { 0x04, 0x0F, 0x86 }) == "04:0F:86", "hex format");
        Console.WriteLine(failures == 0 ? "self-test passed" : failures + " self-test failures");
        return failures == 0 ? 0 : 1;
    }
}
