// lumen-audio: where the TV's sound goes, for the Home's Audio tile. Run as root with the TV's own dotnet:
//   state          S|<speaker selection> O|<optical port 0/1> D|<address>|<major class>|<connected 0/1>|<name> per paired device
//   set <n>        sound_manager_set_speaker_selection(n), then the state
//   bt <address>   the paired device takes the sound: connected first if it is not (A2DP), then selection 5
// The calls are the ones Vetro's own launcher makes for its Audio output card (dock/src/Native/Sound.cs, AudioOutputs.cs).
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

internal static class Program
{
    private const string SoundLib = "libcapi-media-sound-manager-tv.so.0";
    private const string BtLib = "libcapi-network-bluetooth.so.0";

    [DllImport(SoundLib, EntryPoint = "sound_manager_get_speaker_selection")] private static extern int GetSpeaker(out int type);
    [DllImport(SoundLib, EntryPoint = "sound_manager_set_speaker_selection")] private static extern int SetSpeaker(int type);
    [DllImport("libcapi-system-info.so.0", EntryPoint = "system_info_get_custom_bool")]
    private static extern int GetCustomBool(string key, [MarshalAs(UnmanagedType.I1)] out bool value);

    [UnmanagedFunctionPointer(CallingConvention.Cdecl)]
    [return: MarshalAs(UnmanagedType.U1)]
    private delegate bool BondedCb(IntPtr info, IntPtr user);
    [DllImport(BtLib, EntryPoint = "bt_initialize")] private static extern int BtInitialize();
    [DllImport(BtLib, EntryPoint = "bt_audio_initialize")] private static extern int AudioInitialize();
    [DllImport(BtLib, EntryPoint = "bt_adapter_foreach_bonded_device")] private static extern int ForeachBonded(BondedCb cb, IntPtr user);
    [DllImport(BtLib, EntryPoint = "bt_audio_connect")] private static extern int AudioConnect(string address, int profile);

    private sealed class Device { public string Address, Name; public int Major; public bool Connected; }
    private static BondedCb _keep;
    private static bool _bt;

    private static int Main(string[] args)
    {
        string cmd = args.Length > 0 ? args[0] : "state";
        try
        {
            if (cmd == "set" && args.Length > 1)
            {
                int n;
                if (!int.TryParse(args[1], out n) || n < 0 || n > 30) { Console.WriteLine("E|bad value"); return 2; }
                Console.WriteLine("R|" + Safe(() => SetSpeaker(n)));
                Thread.Sleep(600);
            }
            else if (cmd == "bt" && args.Length > 1)
            {
                string addr = args[1];
                Device d = Devices().Find(x => x.Address == addr);
                if (d == null) { Console.WriteLine("E|not paired"); return 2; }
                if (!d.Connected)
                {
                    Safe(() => AudioInitialize());
                    int rc = Safe(() => AudioConnect(addr, 2));
                    Console.WriteLine("C|" + rc);
                    if (rc != 0) { State(); return 1; }
                    // the connection takes a second or two; the selection is made once it is there (as the launcher does, 2.5 s later)
                    for (int i = 0; i < 16 && !d.Connected; i++) { Thread.Sleep(500); d = Devices().Find(x => x.Address == addr) ?? d; }
                }
                int r = Safe(() => SetSpeaker(5));
                if (r != 0) { Thread.Sleep(2500); r = Safe(() => SetSpeaker(5)); }
                Console.WriteLine("R|" + r);
                Thread.Sleep(600);
            }
            State();
            return 0;
        }
        catch (Exception ex) { Console.WriteLine("E|" + Clean(ex.GetType().Name + ": " + ex.Message)); return 1; }
    }

    private static void State()
    {
        int sel = -1;
        try { if (GetSpeaker(out sel) != 0) sel = -1; } catch (Exception) { sel = -1; }
        Console.WriteLine("S|" + sel);
        bool opt = false;
        try { if (GetCustomBool("com.samsung/featureconf/spdif_support", out opt) != 0) opt = false; } catch (Exception) { opt = false; }
        Console.WriteLine("O|" + (opt ? 1 : 0));
        foreach (Device d in Devices())
            Console.WriteLine("D|" + d.Address + "|" + d.Major + "|" + (d.Connected ? 1 : 0) + "|" + Clean(d.Name ?? ""));
    }

    private static int Safe(Func<int> f) { try { return f(); } catch (Exception) { return -999; } }

    private static List<Device> Devices()
    {
        var found = new List<Device>();
        try
        {
            if (!_bt) { int rc = BtInitialize(); _bt = rc == 0; if (rc != 0) { Console.WriteLine("E|bt_initialize " + rc); return found; } }
            _keep = delegate (IntPtr info, IntPtr user) { try { found.Add(Read(info)); } catch (Exception) { } return true; };
            int r = ForeachBonded(_keep, IntPtr.Zero);
            if (r != 0) Console.WriteLine("E|bonded " + r);
        }
        catch (Exception ex) { Console.WriteLine("E|bt " + Clean(ex.GetType().Name)); }
        return found;
    }

    // bt_device_info_s at its C offsets: char* address, char* name, bt_class_s {int major, int minor, int mask}, char** uuids, int count, bool paired, bool connected
    private static Device Read(IntPtr info)
    {
        int p = IntPtr.Size;
        var d = new Device();
        d.Address = Marshal.PtrToStringAnsi(Marshal.ReadIntPtr(info, 0));
        IntPtr name = Marshal.ReadIntPtr(info, p);
        d.Name = name == IntPtr.Zero ? null : Utf8(name);
        d.Major = Marshal.ReadInt32(info, 2 * p);
        int off = 2 * p + 12;
        off = (off + p - 1) / p * p;
        off += p + 4;
        d.Connected = Marshal.ReadByte(info, off + 1) != 0;
        return d;
    }

    private static string Utf8(IntPtr s)
    {
        int n = 0; while (n < 256 && Marshal.ReadByte(s, n) != 0) n++;
        byte[] b = new byte[n]; Marshal.Copy(s, b, 0, n);
        return Encoding.UTF8.GetString(b);
    }

    private static string Clean(string s) { return s.Replace("|", "/").Replace("\n", " ").Replace("\r", " "); }
}
