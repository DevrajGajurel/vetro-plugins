// VetroYouTubeProxy: the Ad-free YouTube Shard's proxy as a standalone .NET 6 process.
//
// The Shard's own proxy (proxy.js) lives inside wrt-service, which Tizen kills and restarts while Cobalt starts; a proxy
// that disappears under Cobalt can make it crash (SIGSEGV on a refused connection). This process runs in its own systemd
// unit, so the listener stays up whatever happens to wrt-service. Behaviour mirrors proxy.js / inject.js of Shard 0.4.4:
//  - CONNECT to any host is a plain tunnel, except www.youtube.com / youtube.com:443, which is opened with the Shard's own
//    leaf certificate (trusted only by the YouTube app started with --content=<copy with the Shard CA>);
//  - on the opened origin the TV start page (/tv) gets one <script> tag and a permissive CSP, and the pinned TizenTube
//    script is served at /vetro-youtube/userscript.js; everything else is forwarded unchanged;
//  - plain requests to http://localhost:8080 (DIAL cast data) are relayed to the TV's own web server, nothing else;
//  - GET /vetro-youtube-proxy/status (origin form, never sent by Cobalt through a proxy) returns counters as JSON.
// Certificate and script are re-read when their files change; without them YouTube is tunnelled, not broken.
// Built by helpers/youtube-proxy (scripts/build-youtube-proxy-helper.cjs); --upstream-address and --upstream-ca exist for
// tests/youtube-dotnet.test.cjs only (a local stand-in for YouTube) and are never passed by the Shard.

using System;
using System.Buffers;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.NetworkInformation;
using System.Net.Security;
using System.Net.Sockets;
using System.Security.Authentication;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

internal sealed class ProxyOptions
{
    public IPAddress ListenAddress = IPAddress.Parse("127.0.0.2");
    public int ListenPort = 8102;
    public string LeafCertificatePath = "";
    public string LeafKeyPath = "";
    public string AuthorityCertificatePath = "";
    public string ScriptPath = "";
    public string ScriptSha256 = "";
    public string ScriptVersion = "";
    public int LocalWebPort = 8080;
    public int MaxConnections = 160;
    public IPEndPoint TestUpstreamEndPoint;
    public string TestUpstreamAuthorityPath = "";

    public static ProxyOptions Parse(string[] arguments)
    {
        var parsedOptions = new ProxyOptions();
        for (int argumentIndex = 0; argumentIndex < arguments.Length; argumentIndex += 2)
        {
            if (argumentIndex + 1 >= arguments.Length) throw new ArgumentException("Missing value for " + arguments[argumentIndex]);
            string optionValue = arguments[argumentIndex + 1];
            switch (arguments[argumentIndex])
            {
                case "--listen":
                    int separatorIndex = optionValue.LastIndexOf(':');
                    if (separatorIndex <= 0 || !IPAddress.TryParse(optionValue.Substring(0, separatorIndex), out IPAddress listenAddress) ||
                        !int.TryParse(optionValue.Substring(separatorIndex + 1), NumberStyles.None, CultureInfo.InvariantCulture, out int listenPort) ||
                        listenPort < 1024 || listenPort > 65535)
                        throw new ArgumentException("--listen expects IPv4:port with port 1024-65535");
                    parsedOptions.ListenAddress = listenAddress;
                    parsedOptions.ListenPort = listenPort;
                    break;
                case "--leaf-cert": parsedOptions.LeafCertificatePath = optionValue; break;
                case "--leaf-key": parsedOptions.LeafKeyPath = optionValue; break;
                case "--ca-cert": parsedOptions.AuthorityCertificatePath = optionValue; break;
                case "--script": parsedOptions.ScriptPath = optionValue; break;
                case "--script-sha256":
                    if (!Regex.IsMatch(optionValue, "^[a-f0-9]{64}$")) throw new ArgumentException("--script-sha256 expects 64 lowercase hex digits");
                    parsedOptions.ScriptSha256 = optionValue;
                    break;
                case "--script-version":
                    if (!Regex.IsMatch(optionValue, @"^[0-9A-Za-z.\-]{1,32}$")) throw new ArgumentException("--script-version is not a plain version");
                    parsedOptions.ScriptVersion = optionValue;
                    break;
                case "--local-port":
                    if (!int.TryParse(optionValue, NumberStyles.None, CultureInfo.InvariantCulture, out parsedOptions.LocalWebPort) ||
                        parsedOptions.LocalWebPort < 1 || parsedOptions.LocalWebPort > 65535)
                        throw new ArgumentException("--local-port is not a port");
                    break;
                case "--max-connections":
                    if (!int.TryParse(optionValue, NumberStyles.None, CultureInfo.InvariantCulture, out parsedOptions.MaxConnections) ||
                        parsedOptions.MaxConnections < 8 || parsedOptions.MaxConnections > 1000)
                        throw new ArgumentException("--max-connections must be 8-1000");
                    break;
                case "--upstream-address":
                    if (!IPEndPoint.TryParse(optionValue, out parsedOptions.TestUpstreamEndPoint) || !IPAddress.IsLoopback(parsedOptions.TestUpstreamEndPoint.Address))
                        throw new ArgumentException("--upstream-address (tests only) expects a loopback IP:port");
                    break;
                case "--upstream-ca": parsedOptions.TestUpstreamAuthorityPath = optionValue; break;
                default: throw new ArgumentException("Unknown option " + arguments[argumentIndex]);
            }
        }
        if (parsedOptions.LeafCertificatePath.Length == 0 || parsedOptions.LeafKeyPath.Length == 0 ||
            parsedOptions.AuthorityCertificatePath.Length == 0 || parsedOptions.ScriptPath.Length == 0 ||
            parsedOptions.ScriptSha256.Length == 0 || parsedOptions.ScriptVersion.Length == 0)
            throw new ArgumentException("Required: --leaf-cert --leaf-key --ca-cert --script --script-sha256 --script-version");
        return parsedOptions;
    }
}

// Reads HTTP heads and bodies from a stream through a small buffer (TLS records arrive in pieces).
internal sealed class BufferedReader
{
    private readonly Stream sourceStream;
    private readonly byte[] readBuffer = new byte[16384];
    private int bufferStart;
    private int bufferEnd;

    public BufferedReader(Stream source) { sourceStream = source; }

    private async ValueTask<bool> FillAsync(CancellationToken cancellation)
    {
        if (bufferStart > 0 && bufferStart == bufferEnd) { bufferStart = 0; bufferEnd = 0; }
        if (bufferEnd == readBuffer.Length)
        {
            Buffer.BlockCopy(readBuffer, bufferStart, readBuffer, 0, bufferEnd - bufferStart);
            bufferEnd -= bufferStart;
            bufferStart = 0;
        }
        int receivedCount = await sourceStream.ReadAsync(readBuffer.AsMemory(bufferEnd), cancellation);
        if (receivedCount == 0) return false;
        bufferEnd += receivedCount;
        return true;
    }

    // The head up to (not including) the blank line, or null on a clean close before any byte.
    public async Task<string> ReadHeadAsync(int maximumBytes, CancellationToken cancellation)
    {
        var headBytes = new MemoryStream();
        int matchedTerminator = 0;
        while (true)
        {
            if (bufferStart == bufferEnd && !await FillAsync(cancellation))
            {
                if (headBytes.Length == 0) return null;
                throw new IOException("Connection closed inside a request head");
            }
            while (bufferStart < bufferEnd)
            {
                byte currentByte = readBuffer[bufferStart++];
                headBytes.WriteByte(currentByte);
                matchedTerminator = (matchedTerminator == 0 || matchedTerminator == 2) && currentByte == 13 ? matchedTerminator + 1
                    : (matchedTerminator == 1 || matchedTerminator == 3) && currentByte == 10 ? matchedTerminator + 1
                    : currentByte == 13 ? 1 : 0;
                if (matchedTerminator == 4)
                    return Encoding.Latin1.GetString(headBytes.GetBuffer(), 0, (int)headBytes.Length - 4);
                if (headBytes.Length > maximumBytes) throw new InvalidDataException("Request head too large");
            }
        }
    }

    public async Task<string> ReadLineAsync(int maximumBytes, CancellationToken cancellation)
    {
        var lineBytes = new MemoryStream();
        while (true)
        {
            if (bufferStart == bufferEnd && !await FillAsync(cancellation)) throw new IOException("Connection closed inside a line");
            while (bufferStart < bufferEnd)
            {
                byte currentByte = readBuffer[bufferStart++];
                if (currentByte == 10)
                {
                    int lineLength = (int)lineBytes.Length;
                    if (lineLength > 0 && lineBytes.GetBuffer()[lineLength - 1] == 13) lineLength--;
                    return Encoding.Latin1.GetString(lineBytes.GetBuffer(), 0, lineLength);
                }
                lineBytes.WriteByte(currentByte);
                if (lineBytes.Length > maximumBytes) throw new InvalidDataException("Line too long");
            }
        }
    }

    public async Task ReadExactAsync(byte[] destination, int destinationOffset, int byteCount, CancellationToken cancellation)
    {
        while (byteCount > 0)
        {
            if (bufferStart == bufferEnd && !await FillAsync(cancellation)) throw new IOException("Connection closed inside a body");
            int copiedCount = Math.Min(byteCount, bufferEnd - bufferStart);
            Buffer.BlockCopy(readBuffer, bufferStart, destination, destinationOffset, copiedCount);
            bufferStart += copiedCount;
            destinationOffset += copiedCount;
            byteCount -= copiedCount;
        }
    }
}

internal sealed class HeaderField
{
    public readonly string Name;
    public readonly string Value;
    public HeaderField(string name, string value) { Name = name; Value = value; }
}

internal sealed class RequestTooLargeException : Exception { }

internal sealed class YouTubeProxy
{
    private const string ScriptUrlPath = "/vetro-youtube/userscript.js";
    private const string StatusPath = "/vetro-youtube-proxy/status";
    private const string ServiceVersion = "1.0.0";
    private const int MaxBodyBytes = 8 * 1024 * 1024;
    private const int MaxInitialHeadBytes = 8192;
    private const int MaxRequestHeadBytes = 65536;
    private static readonly TimeSpan InitialHeadTimeout = TimeSpan.FromSeconds(20);
    private static readonly TimeSpan HandshakeTimeout = TimeSpan.FromSeconds(15);
    private static readonly TimeSpan KeepAliveTimeout = TimeSpan.FromSeconds(65);
    private static readonly TimeSpan ConnectTimeout = TimeSpan.FromSeconds(20);
    private static readonly TimeSpan ResponseTimeout = TimeSpan.FromMinutes(3);
    private const long IdleTimeoutMilliseconds = 5 * 60 * 1000;

    private const string PagePolicy = "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'; img-src * data: blob:; media-src * data: blob:; " +
        "script-src * data: blob: 'unsafe-inline' 'unsafe-eval'; style-src * data: blob: 'unsafe-inline'; connect-src * ws: wss: data: blob:; font-src * data:";
    private static readonly Regex MetaPolicyPattern = new Regex(
        @"<meta\b[^>]*http-equiv\s*=\s*(?:[""']Content-Security-Policy(?:-Report-Only)?[""']|Content-Security-Policy(?:-Report-Only)?(?=[>\s\/]))[^>]*>",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    private static readonly Regex BodyClosePattern = new Regex(@"</body\s*>", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.RightToLeft);
    private static readonly Regex ConnectPattern = new Regex(
        @"^CONNECT (?:\[(?<ipv6>[0-9a-fA-F:]+)\]|(?<hostname>[^ :\[\]]+)):(?<port>\d{1,5}) HTTP/1\.[01]$", RegexOptions.CultureInvariant);
    private static readonly Regex LocalRequestPattern = new Regex(
        @"^(?<method>[A-Z]{3,7}) http://(?:localhost|127\.0\.0\.1):(?<port>\d{1,5})(?<path>/[^ ]*) HTTP/1\.[01]$", RegexOptions.CultureInvariant);
    private static readonly HashSet<string> InterceptedHosts = new HashSet<string>(StringComparer.Ordinal) { "www.youtube.com", "youtube.com" };
    private static readonly HashSet<string> HopByHopHeaders = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        "connection", "proxy-connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer",
        "transfer-encoding", "upgrade", "content-length", "host", "expect" };
    private static readonly HashSet<string> TvPageRequestDropped = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        "accept-encoding", "if-none-match", "if-modified-since", "if-match", "if-unmodified-since", "range" };
    private static readonly HashSet<string> TvPageResponseDropped = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        "content-security-policy", "content-security-policy-report-only", "content-encoding", "etag", "last-modified",
        "expires", "cache-control", "pragma", "age" };

    private readonly ProxyOptions options;
    private readonly HttpClient upstreamClient;
    private readonly object materialLock = new object();
    private readonly LinkedList<string> logLines = new LinkedList<string>();
    private readonly long startedUnix = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

    private string certificateStamp;
    private SslStreamCertificateContext certificateContext;
    private string scriptStamp;
    private byte[] scriptBytes;
    private HashSet<IPAddress> localAddresses = new HashSet<IPAddress>();
    private long localAddressesReadTicks = long.MinValue;

    private long tunnelCount, openedCount, relayedCount, acceptedCount, refusedCount, foreignCount, pageCount, lastPageUnix;
    private long scriptServedCount, upstreamFailureCount, tlsRefusedCount;
    private int liveConnections;
    private int loggedFirstConnection, loggedOddRequest, loggedForeign;

    public YouTubeProxy(ProxyOptions proxyOptions)
    {
        options = proxyOptions;
        var upstreamHandler = new SocketsHttpHandler {
            UseProxy = false,
            UseCookies = false,
            AllowAutoRedirect = false,
            AutomaticDecompression = DecompressionMethods.None,
            ConnectTimeout = TimeSpan.FromSeconds(15),
            PooledConnectionIdleTimeout = TimeSpan.FromSeconds(60),
            PooledConnectionLifetime = TimeSpan.FromMinutes(5),
            MaxConnectionsPerServer = 16,
            MaxResponseHeadersLength = 256
        };
        if (options.TestUpstreamEndPoint != null) UseTestUpstream(upstreamHandler);
        upstreamClient = new HttpClient(upstreamHandler) { Timeout = TimeSpan.FromSeconds(30), DefaultRequestVersion = HttpVersion.Version11,
             DefaultVersionPolicy = HttpVersionPolicy.RequestVersionExact };
    }

    // Tests only: every upstream connection goes to a local stand-in for YouTube, whose certificate chains to the given authority.
    private void UseTestUpstream(SocketsHttpHandler upstreamHandler)
    {
        IPEndPoint testEndPoint = options.TestUpstreamEndPoint;
        upstreamHandler.ConnectCallback = async (connectContext, cancellation) =>
        {
            var testSocket = new Socket(testEndPoint.AddressFamily, SocketType.Stream, ProtocolType.Tcp) { NoDelay = true };
            try { await testSocket.ConnectAsync(testEndPoint, cancellation); }
            catch { testSocket.Dispose(); throw; }
            return new NetworkStream(testSocket, ownsSocket: true);
        };
        if (options.TestUpstreamAuthorityPath.Length == 0) return;
        var testAuthority = new X509Certificate2(File.ReadAllBytes(options.TestUpstreamAuthorityPath));
        upstreamHandler.SslOptions.RemoteCertificateValidationCallback = (sender, certificate, chain, policyErrors) =>
        {
            if (policyErrors == SslPolicyErrors.None) return true;
            if (certificate == null || (policyErrors & ~SslPolicyErrors.RemoteCertificateChainErrors) != 0) return false;
            using var testChain = new X509Chain();
            testChain.ChainPolicy.TrustMode = X509ChainTrustMode.CustomRootTrust;
            testChain.ChainPolicy.CustomTrustStore.Add(testAuthority);
            testChain.ChainPolicy.RevocationMode = X509RevocationMode.NoCheck;
            return testChain.Build(new X509Certificate2(certificate));
        };
    }

    private void Log(string message)
    {
        string line = DateTime.UtcNow.ToString("HH:mm:ss", CultureInfo.InvariantCulture) + " " + message;
        lock (logLines)
        {
            logLines.AddLast(line);
            while (logLines.Count > 120) logLines.RemoveFirst();
        }
        Console.WriteLine(line);
    }

    public async Task<int> RunAsync()
    {
        var listenSocket = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
        try
        {
            listenSocket.SetSocketOption(SocketOptionLevel.Socket, SocketOptionName.ReuseAddress, true);
            listenSocket.Bind(new IPEndPoint(options.ListenAddress, options.ListenPort));
            listenSocket.Listen(128);
        }
        catch (SocketException problem)
        {
            Console.Error.WriteLine("Cannot listen on " + options.ListenAddress + ":" + options.ListenPort + ": " + problem.SocketErrorCode);
            return 69;
        }
        Log("listening on " + options.ListenAddress + ":" + options.ListenPort + " (pid " + Environment.ProcessId + ", version " + ServiceVersion + ")");
        Log(GetCertificateContext() != null ? "certificate ready" : "certificate not ready: YouTube is tunnelled until it is");
        Log(GetScript() != null ? "TizenTube " + options.ScriptVersion + " ready" : "script not ready: YouTube is tunnelled until it is");
        while (true)
        {
            Socket clientSocket;
            try { clientSocket = await listenSocket.AcceptAsync(); }
            catch (SocketException problem) { Log("accept failed: " + problem.SocketErrorCode); await Task.Delay(200); continue; }
            _ = HandleClientAsync(clientSocket);
        }
    }

    // ---- material (certificate, script), re-read when the files change ----

    private static string StampOf(params string[] paths)
    {
        var stampBuilder = new StringBuilder();
        foreach (string path in paths)
        {
            var fileInformation = new FileInfo(path);
            if (!fileInformation.Exists) return null;
            stampBuilder.Append(fileInformation.LastWriteTimeUtc.Ticks).Append(':').Append(fileInformation.Length).Append('|');
        }
        return stampBuilder.ToString();
    }

    private SslStreamCertificateContext GetCertificateContext()
    {
        lock (materialLock)
        {
            string currentStamp;
            try { currentStamp = StampOf(options.LeafCertificatePath, options.LeafKeyPath, options.AuthorityCertificatePath); }
            catch (Exception problem) when (problem is IOException || problem is UnauthorizedAccessException) { currentStamp = null; }
            if (currentStamp == null) { certificateStamp = null; certificateContext = null; return null; }
            if (currentStamp == certificateStamp) return certificateContext;
            certificateStamp = currentStamp;
            try
            {
                var leafCertificate = X509Certificate2.CreateFromPemFile(options.LeafCertificatePath, options.LeafKeyPath);
                var authorityCertificate = new X509Certificate2(File.ReadAllBytes(options.AuthorityCertificatePath));
                certificateContext = SslStreamCertificateContext.Create(leafCertificate,
                    new X509Certificate2Collection(authorityCertificate), offline: true);
                Log("certificate loaded (" + leafCertificate.Subject + ", until " +
                    leafCertificate.NotAfter.ToUniversalTime().ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) + ")");
            }
            catch (Exception problem) when (problem is CryptographicException || problem is IOException ||
                problem is UnauthorizedAccessException || problem is ArgumentException)
            {
                Log("certificate load failed: " + problem.GetType().Name + " " + problem.Message);
                certificateContext = null;
            }
            return certificateContext;
        }
    }

    private byte[] GetScript()
    {
        lock (materialLock)
        {
            string currentStamp;
            try { currentStamp = StampOf(options.ScriptPath); }
            catch (Exception problem) when (problem is IOException || problem is UnauthorizedAccessException) { currentStamp = null; }
            if (currentStamp == null) { scriptStamp = null; scriptBytes = null; return null; }
            if (currentStamp == scriptStamp) return scriptBytes;
            scriptStamp = currentStamp;
            scriptBytes = null;
            try
            {
                byte[] candidateBytes = File.ReadAllBytes(options.ScriptPath);
                string candidateHash = Convert.ToHexString(SHA256.HashData(candidateBytes)).ToLowerInvariant();
                if (candidateHash == options.ScriptSha256) scriptBytes = candidateBytes;
                else Log("script SHA-256 mismatch: not used");
            }
            catch (Exception problem) when (problem is IOException || problem is UnauthorizedAccessException)
            {
                Log("script read failed: " + problem.Message);
            }
            return scriptBytes;
        }
    }

    // ---- who may connect ----

    private bool IsAllowed(IPAddress remoteAddress)
    {
        if (remoteAddress.IsIPv4MappedToIPv6) remoteAddress = remoteAddress.MapToIPv4();
        if (IPAddress.IsLoopback(remoteAddress)) return true;
        if (!options.ListenAddress.Equals(IPAddress.Any)) return IPAddress.IsLoopback(options.ListenAddress);
        long nowTicks = Environment.TickCount64;
        lock (materialLock)
        {
            if (nowTicks - localAddressesReadTicks > 30000)
            {
                var freshAddresses = new HashSet<IPAddress>();
                try
                {
                    foreach (NetworkInterface networkInterface in NetworkInterface.GetAllNetworkInterfaces())
                        foreach (UnicastIPAddressInformation addressInformation in networkInterface.GetIPProperties().UnicastAddresses)
                            freshAddresses.Add(addressInformation.Address.IsIPv4MappedToIPv6 ? addressInformation.Address.MapToIPv4() : addressInformation.Address);
                }
                catch (NetworkInformationException) { }
                localAddresses = freshAddresses;
                localAddressesReadTicks = nowTicks;
            }
            return localAddresses.Contains(remoteAddress);
        }
    }

    // ---- one client connection ----

    private async Task HandleClientAsync(Socket clientSocket)
    {
        bool countedLive = false;
        try
        {
            using (clientSocket)
            {
                clientSocket.NoDelay = true;
                var remoteEndPoint = (IPEndPoint)clientSocket.RemoteEndPoint;
                if (!IsAllowed(remoteEndPoint.Address))
                {
                    Interlocked.Increment(ref foreignCount);
                    if (Interlocked.Exchange(ref loggedForeign, 1) == 0) Log("refused a connection from outside the TV (" + remoteEndPoint.Address + ")");
                    return;
                }
                using var clientStream = new NetworkStream(clientSocket, ownsSocket: false);
                string initialHead;
                using (var headTimeout = new CancellationTokenSource(InitialHeadTimeout))
                    initialHead = await ReadInitialHeadAsync(clientSocket, headTimeout.Token);
                if (initialHead == null) return;
                string requestLine = initialHead.Split("\r\n")[0];

                if (requestLine == "GET " + StatusPath + " HTTP/1.1" || requestLine == "GET " + StatusPath + " HTTP/1.0")
                {
                    await WriteStatusAsync(clientStream);
                    return;
                }

                if (Interlocked.Increment(ref liveConnections) > options.MaxConnections)
                {
                    Interlocked.Decrement(ref liveConnections);
                    Interlocked.Increment(ref refusedCount);
                    await WriteSimpleResponseAsync(clientStream, "502 Bad Gateway");
                    return;
                }
                countedLive = true;
                Interlocked.Increment(ref acceptedCount);
                if (Interlocked.Exchange(ref loggedFirstConnection, 1) == 0) Log("first connection from the app, from " + remoteEndPoint.Address);

                Match connectMatch = ConnectPattern.Match(requestLine);
                if (!connectMatch.Success)
                {
                    if (await TryRelayLocalAsync(clientSocket, clientStream, initialHead)) return;
                    if (Interlocked.Exchange(ref loggedOddRequest, 1) == 0)
                        Log("not a CONNECT request: " + requestLine.Substring(0, Math.Min(60, requestLine.Length)));
                    await WriteSimpleResponseAsync(clientStream, "502 Bad Gateway");
                    return;
                }
                string targetHost = connectMatch.Groups["ipv6"].Success ? connectMatch.Groups["ipv6"].Value : connectMatch.Groups["hostname"].Value.ToLowerInvariant();
                int targetPort = int.Parse(connectMatch.Groups["port"].Value, CultureInfo.InvariantCulture);
                if (targetPort < 1 || targetPort > 65535 ||
                    connectMatch.Groups["ipv6"].Success && (!IPAddress.TryParse(targetHost, out IPAddress parsedAddress) || parsedAddress.AddressFamily != AddressFamily.InterNetworkV6))
                {
                    await WriteSimpleResponseAsync(clientStream, "400 Bad Request");
                    return;
                }

                if (targetPort == 443 && InterceptedHosts.Contains(targetHost))
                {
                    SslStreamCertificateContext currentCertificate = GetCertificateContext();
                    byte[] currentScript = GetScript();
                    if (currentCertificate != null && currentScript != null)
                    {
                        Interlocked.Increment(ref openedCount);
                        await ServeInterceptedAsync(clientStream, targetHost, currentCertificate);
                        return;
                    }
                }
                Interlocked.Increment(ref tunnelCount);
                await TunnelAsync(clientSocket, clientStream, targetHost, targetPort);
            }
        }
        catch (Exception problem) when (problem is IOException || problem is SocketException || problem is ObjectDisposedException ||
            problem is OperationCanceledException || problem is InvalidDataException)
        {
            // the app went away or sent something unusable: the connection is simply closed
        }
        catch (Exception problem)
        {
            Log("internal error: " + problem.GetType().Name + " " + problem.Message);
        }
        finally
        {
            if (countedLive) Interlocked.Decrement(ref liveConnections);
        }
    }

    // Reads the first head byte by byte straight from the socket, so nothing after it (a pipelined TLS ClientHello) is consumed.
    private static async Task<string> ReadInitialHeadAsync(Socket clientSocket, CancellationToken cancellation)
    {
        byte[] headBytes = new byte[MaxInitialHeadBytes];
        for (int headLength = 0; headLength < headBytes.Length; headLength++)
        {
            int receivedCount = await clientSocket.ReceiveAsync(headBytes.AsMemory(headLength, 1), SocketFlags.None, cancellation);
            if (receivedCount == 0) return null;
            if (headLength >= 3 && headBytes[headLength - 3] == 13 && headBytes[headLength - 2] == 10 &&
                headBytes[headLength - 1] == 13 && headBytes[headLength] == 10)
                return Encoding.Latin1.GetString(headBytes, 0, headLength - 3);
        }
        throw new InvalidDataException("Initial head too large");
    }

    private static Task WriteAsciiAsync(Stream destination, string text) =>
        destination.WriteAsync(Encoding.Latin1.GetBytes(text)).AsTask();

    private static Task WriteSimpleResponseAsync(Stream destination, string statusText) =>
        WriteAsciiAsync(destination, "HTTP/1.1 " + statusText + "\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");

    private async Task WriteStatusAsync(Stream destination)
    {
        long residentKibibytes = 0;
        try
        {
            foreach (string statusLine in File.ReadLines("/proc/self/status"))
                if (statusLine.StartsWith("VmRSS:", StringComparison.Ordinal))
                    long.TryParse(statusLine.Substring(6).Trim().Split(' ')[0], NumberStyles.None, CultureInfo.InvariantCulture, out residentKibibytes);
        }
        catch (IOException) { }
        string[] recentLog;
        lock (logLines) recentLog = logLines.Reverse().Take(40).Reverse().ToArray();
        var json = new StringBuilder("{");
        void AppendNumber(string name, long value) => json.Append('"').Append(name).Append("\":").Append(value.ToString(CultureInfo.InvariantCulture)).Append(',');
        void AppendText(string name, string value) => json.Append('"').Append(name).Append("\":\"").Append(JsonEscape(value)).Append("\",");
        AppendText("service", "vetro-youtube-proxy");
        AppendText("version", ServiceVersion);
        AppendNumber("pid", Environment.ProcessId);
        AppendNumber("startedUnix", startedUnix);
        AppendText("listen", options.ListenAddress + ":" + options.ListenPort);
        AppendText("scriptVersion", options.ScriptVersion);
        AppendText("scriptSha256", options.ScriptSha256);
        json.Append("\"scriptReady\":").Append(GetScript() != null ? "true" : "false").Append(',');
        json.Append("\"certificateReady\":").Append(GetCertificateContext() != null ? "true" : "false").Append(',');
        AppendNumber("tunnels", Interlocked.Read(ref tunnelCount));
        AppendNumber("opened", Interlocked.Read(ref openedCount));
        AppendNumber("relayed", Interlocked.Read(ref relayedCount));
        AppendNumber("accepted", Interlocked.Read(ref acceptedCount));
        AppendNumber("refused", Interlocked.Read(ref refusedCount));
        AppendNumber("foreign", Interlocked.Read(ref foreignCount));
        AppendNumber("live", Volatile.Read(ref liveConnections));
        AppendNumber("pages", Interlocked.Read(ref pageCount));
        AppendNumber("lastPageUnix", Interlocked.Read(ref lastPageUnix));
        AppendNumber("scriptServed", Interlocked.Read(ref scriptServedCount));
        AppendNumber("upstreamFailures", Interlocked.Read(ref upstreamFailureCount));
        AppendNumber("tlsRefused", Interlocked.Read(ref tlsRefusedCount));
        AppendNumber("rssKiB", residentKibibytes);
        AppendNumber("managedKiB", GC.GetTotalMemory(false) / 1024);
        AppendNumber("cpuMilliseconds", (long)System.Diagnostics.Process.GetCurrentProcess().TotalProcessorTime.TotalMilliseconds);
        json.Append("\"log\":[").Append(string.Join(",", recentLog.Select(entry => "\"" + JsonEscape(entry) + "\""))).Append("]}");
        byte[] payload = Encoding.UTF8.GetBytes(json.ToString());
        await WriteAsciiAsync(destination, "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nCache-Control: no-store\r\nConnection: close\r\nContent-Length: " +
            payload.Length.ToString(CultureInfo.InvariantCulture) + "\r\n\r\n");
        await destination.WriteAsync(payload);
    }

    private static string JsonEscape(string text)
    {
        var escaped = new StringBuilder(text.Length + 8);
        foreach (char character in text)
        {
            if (character == '"' || character == '\\') escaped.Append('\\').Append(character);
            else if (character < 0x20) escaped.Append("\\u").Append(((int)character).ToString("x4", CultureInfo.InvariantCulture));
            else escaped.Append(character);
        }
        return escaped.ToString();
    }

    // ---- plain tunnel ----

    private async Task TunnelAsync(Socket clientSocket, Stream clientStream, string targetHost, int targetPort)
    {
        using var upstreamSocket = new Socket(SocketType.Stream, ProtocolType.Tcp);
        upstreamSocket.NoDelay = true;
        try
        {
            using var connectTimeout = new CancellationTokenSource(ConnectTimeout);
            await upstreamSocket.ConnectAsync(new DnsEndPoint(targetHost, targetPort), connectTimeout.Token);
        }
        catch (Exception problem) when (problem is SocketException || problem is OperationCanceledException)
        {
            await WriteSimpleResponseAsync(clientStream, "502 Bad Gateway");
            return;
        }
        await WriteAsciiAsync(clientStream, "HTTP/1.1 200 Connection Established\r\n\r\n");
        await RelayAsync(clientSocket, upstreamSocket);
    }

    // Copies both ways until both sides finished, one side failed, or nothing moved for IdleTimeoutMilliseconds.
    private static async Task RelayAsync(Socket firstSocket, Socket secondSocket)
    {
        long lastActivityTicks = Environment.TickCount64;
        async Task PumpAsync(Socket sourceSocket, Socket destinationSocket)
        {
            byte[] pumpBuffer = ArrayPool<byte>.Shared.Rent(16384);
            try
            {
                while (true)
                {
                    int receivedCount = await sourceSocket.ReceiveAsync(pumpBuffer.AsMemory(0, 16384), SocketFlags.None);
                    if (receivedCount == 0) { try { destinationSocket.Shutdown(SocketShutdown.Send); } catch (SocketException) { } return; }
                    Volatile.Write(ref lastActivityTicks, Environment.TickCount64);
                    int sentTotal = 0;
                    while (sentTotal < receivedCount)
                        sentTotal += await destinationSocket.SendAsync(pumpBuffer.AsMemory(sentTotal, receivedCount - sentTotal), SocketFlags.None);
                }
            }
            finally { ArrayPool<byte>.Shared.Return(pumpBuffer); }
        }
        Task forwardPump = PumpAsync(firstSocket, secondSocket);
        Task backwardPump = PumpAsync(secondSocket, firstSocket);
        Task bothPumps = Task.WhenAll(forwardPump, backwardPump);
        while (true)
        {
            Task finishedTask = await Task.WhenAny(bothPumps, forwardPump.IsCompleted ? backwardPump : forwardPump, Task.Delay(30000));
            if (bothPumps.IsCompleted || forwardPump.IsFaulted || backwardPump.IsFaulted) break;
            if (Environment.TickCount64 - Volatile.Read(ref lastActivityTicks) > IdleTimeoutMilliseconds) break;
        }
        try { firstSocket.Close(); } catch (SocketException) { }
        try { secondSocket.Close(); } catch (SocketException) { }
        try { await bothPumps; } catch (Exception) { /* closed under it */ }
    }

    // ---- DIAL data relay to the TV's own web server ----

    private async Task<bool> TryRelayLocalAsync(Socket clientSocket, Stream clientStream, string initialHead)
    {
        string[] headLines = initialHead.Split("\r\n");
        Match localMatch = LocalRequestPattern.Match(headLines[0]);
        if (!localMatch.Success || !int.TryParse(localMatch.Groups["port"].Value, NumberStyles.None, CultureInfo.InvariantCulture, out int requestedPort) ||
            requestedPort != options.LocalWebPort)
            return false;
        var forwardedHead = new StringBuilder();
        forwardedHead.Append(localMatch.Groups["method"].Value).Append(' ').Append(localMatch.Groups["path"].Value).Append(" HTTP/1.1\r\n");
        foreach (string headLine in headLines.Skip(1))
            if (!Regex.IsMatch(headLine, "^(proxy-)?connection:", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant))
                forwardedHead.Append(headLine).Append("\r\n");
        forwardedHead.Append("Connection: close\r\n\r\n");
        if (Interlocked.Increment(ref relayedCount) == 1) Log("relaying the app's requests to the TV's web server (port " + options.LocalWebPort + ")");
        using var localSocket = new Socket(AddressFamily.InterNetwork, SocketType.Stream, ProtocolType.Tcp);
        try
        {
            using var connectTimeout = new CancellationTokenSource(ConnectTimeout);
            await localSocket.ConnectAsync(new IPEndPoint(IPAddress.Loopback, options.LocalWebPort), connectTimeout.Token);
        }
        catch (Exception problem) when (problem is SocketException || problem is OperationCanceledException)
        {
            await WriteSimpleResponseAsync(clientStream, "502 Bad Gateway");
            return true;
        }
        await localSocket.SendAsync(Encoding.Latin1.GetBytes(forwardedHead.ToString()), SocketFlags.None);
        await RelayAsync(clientSocket, localSocket);
        return true;
    }

    // ---- the opened YouTube origin ----

    private async Task ServeInterceptedAsync(Stream clientStream, string connectHost, SslStreamCertificateContext currentCertificate)
    {
        await WriteAsciiAsync(clientStream, "HTTP/1.1 200 Connection Established\r\n\r\n");
        using var tlsStream = new SslStream(clientStream, leaveInnerStreamOpen: true);
        try
        {
            using var handshakeTimeout = new CancellationTokenSource(HandshakeTimeout);
            await tlsStream.AuthenticateAsServerAsync(new SslServerAuthenticationOptions {
                ServerCertificateContext = currentCertificate,
                EnabledSslProtocols = SslProtocols.Tls12 | SslProtocols.Tls13,
                ClientCertificateRequired = false
            }, handshakeTimeout.Token);
        }
        catch (AuthenticationException problem)
        {
            if (Interlocked.Increment(ref tlsRefusedCount) <= 5) Log("TLS refused by the app: " + problem.Message);
            return;
        }
        var requestReader = new BufferedReader(tlsStream);
        while (true)
        {
            string requestHead;
            using (var keepAliveTimeout = new CancellationTokenSource(KeepAliveTimeout))
                requestHead = await requestReader.ReadHeadAsync(MaxRequestHeadBytes, keepAliveTimeout.Token);
            if (requestHead == null) return;
            bool keepConnection;
            using (var responseTimeout = new CancellationTokenSource(ResponseTimeout))
                keepConnection = await ServeRequestAsync(tlsStream, requestReader, connectHost, requestHead, responseTimeout.Token);
            if (!keepConnection) return;
        }
    }

    private static bool IsTvPage(string requestTarget) =>
        requestTarget == "/tv" || requestTarget == "/tv/" || requestTarget.StartsWith("/tv?", StringComparison.Ordinal) ||
        requestTarget.StartsWith("/tv/?", StringComparison.Ordinal) || requestTarget.StartsWith("/tv#", StringComparison.Ordinal) ||
        requestTarget.StartsWith("/tv/#", StringComparison.Ordinal);

    private static async Task<byte[]> ReadChunkedBodyAsync(BufferedReader requestReader, CancellationToken cancellation)
    {
        var bodyStream = new MemoryStream();
        while (true)
        {
            string sizeLine = await requestReader.ReadLineAsync(1024, cancellation);
            int extensionIndex = sizeLine.IndexOf(';');
            string sizeText = (extensionIndex >= 0 ? sizeLine.Substring(0, extensionIndex) : sizeLine).Trim();
            if (!int.TryParse(sizeText, NumberStyles.AllowHexSpecifier, CultureInfo.InvariantCulture, out int chunkSize) || chunkSize < 0)
                throw new InvalidDataException("Bad chunk size");
            if (chunkSize == 0)
            {
                while ((await requestReader.ReadLineAsync(8192, cancellation)).Length > 0) { }  // trailers
                return bodyStream.ToArray();
            }
            if (bodyStream.Length + chunkSize > MaxBodyBytes) throw new RequestTooLargeException();
            byte[] chunkBytes = new byte[chunkSize];
            await requestReader.ReadExactAsync(chunkBytes, 0, chunkSize, cancellation);
            bodyStream.Write(chunkBytes, 0, chunkSize);
            if ((await requestReader.ReadLineAsync(16, cancellation)).Length != 0) throw new InvalidDataException("Bad chunk end");
        }
    }

    private static byte[] Decompress(byte[] compressedBytes, string encodingName)
    {
        Stream decoderStream = encodingName switch {
            "gzip" or "x-gzip" => new GZipStream(new MemoryStream(compressedBytes), CompressionMode.Decompress),
            "deflate" => compressedBytes.Length > 1 && (compressedBytes[0] & 0x0f) == 8 && ((compressedBytes[0] << 8) | compressedBytes[1]) % 31 == 0
                ? new ZLibStream(new MemoryStream(compressedBytes), CompressionMode.Decompress)
                : new DeflateStream(new MemoryStream(compressedBytes), CompressionMode.Decompress),
            "br" => new BrotliStream(new MemoryStream(compressedBytes), CompressionMode.Decompress),
            _ => throw new InvalidDataException("unsupported content-encoding: " + encodingName)
        };
        using (decoderStream)
        {
            var plainStream = new MemoryStream();
            byte[] copyBuffer = new byte[16384];
            int readCount;
            while ((readCount = decoderStream.Read(copyBuffer, 0, copyBuffer.Length)) > 0)
            {
                plainStream.Write(copyBuffer, 0, readCount);
                if (plainStream.Length > MaxBodyBytes) throw new InvalidDataException("decompressed body too large");
            }
            return plainStream.ToArray();
        }
    }

    private static IEnumerable<KeyValuePair<string, string>> ResponseHeaders(HttpResponseMessage upstreamResponse)
    {
        foreach (var header in upstreamResponse.Headers.NonValidated)
            foreach (string headerValue in header.Value) yield return new KeyValuePair<string, string>(header.Key, headerValue);
        foreach (var header in upstreamResponse.Content.Headers.NonValidated)
            foreach (string headerValue in header.Value) yield return new KeyValuePair<string, string>(header.Key, headerValue);
    }

    // Serves one request on the opened connection. Returns whether the connection may carry another one.
    private async Task<bool> ServeRequestAsync(SslStream tlsStream, BufferedReader requestReader, string connectHost, string requestHead, CancellationToken cancellation)
    {
        string[] headLines = requestHead.Split("\r\n");
        string[] requestLineParts = headLines[0].Split(' ');
        if (requestLineParts.Length != 3 || requestLineParts[0].Length == 0 || !requestLineParts[1].StartsWith("/", StringComparison.Ordinal) ||
            requestLineParts[2] != "HTTP/1.1" && requestLineParts[2] != "HTTP/1.0" || requestLineParts[0].Any(character => character < 'A' || character > 'Z'))
        {
            await WriteSimpleResponseAsync(tlsStream, "400 Bad Request");
            return false;
        }
        string requestMethod = requestLineParts[0], requestTarget = requestLineParts[1];
        bool clientIsHttp11 = requestLineParts[2] == "HTTP/1.1";
        var requestHeaders = new List<HeaderField>();
        foreach (string headLine in headLines.Skip(1))
        {
            int colonIndex = headLine.IndexOf(':');
            if (colonIndex <= 0) continue;
            requestHeaders.Add(new HeaderField(headLine.Substring(0, colonIndex).Trim(), headLine.Substring(colonIndex + 1).Trim()));
        }
        string HeaderValue(string headerName) =>
            string.Join(", ", requestHeaders.Where(field => field.Name.Equals(headerName, StringComparison.OrdinalIgnoreCase)).Select(field => field.Value));

        string connectionOption = HeaderValue("connection");
        var connectionTokens = new HashSet<string>(connectionOption.Split(',').Select(token => token.Trim()).Where(token => token.Length > 0), StringComparer.OrdinalIgnoreCase);
        bool closeAfter = clientIsHttp11 ? connectionTokens.Contains("close") : !connectionTokens.Contains("keep-alive");

        string hostHeader = HeaderValue("host").ToLowerInvariant();
        int portSeparator = hostHeader.LastIndexOf(':');
        if (portSeparator > 0 && hostHeader.IndexOf(']') < portSeparator) hostHeader = hostHeader.Substring(0, portSeparator);
        if (hostHeader.Length == 0) hostHeader = connectHost;
        if (!InterceptedHosts.Contains(hostHeader))
        {
            await WriteAsciiAsync(tlsStream, "HTTP/1.1 421 Misdirected Request\r\nContent-Length: 0\r\nConnection: " + (closeAfter ? "close" : "keep-alive") + "\r\n\r\n");
            return !closeAfter && !HasRequestBody(requestHeaders);
        }

        if (HeaderValue("expect").Equals("100-continue", StringComparison.OrdinalIgnoreCase) && clientIsHttp11)
            await WriteAsciiAsync(tlsStream, "HTTP/1.1 100 Continue\r\n\r\n");

        byte[] requestBody;
        try
        {
            if (HeaderValue("transfer-encoding").Length > 0)
            {
                if (!HeaderValue("transfer-encoding").Equals("chunked", StringComparison.OrdinalIgnoreCase))
                {
                    await WriteSimpleResponseAsync(tlsStream, "501 Not Implemented");
                    return false;
                }
                requestBody = await ReadChunkedBodyAsync(requestReader, cancellation);
            }
            else if (HeaderValue("content-length").Length > 0)
            {
                if (!int.TryParse(HeaderValue("content-length"), NumberStyles.None, CultureInfo.InvariantCulture, out int declaredLength))
                {
                    await WriteSimpleResponseAsync(tlsStream, "400 Bad Request");
                    return false;
                }
                if (declaredLength > MaxBodyBytes) throw new RequestTooLargeException();
                requestBody = new byte[declaredLength];
                await requestReader.ReadExactAsync(requestBody, 0, declaredLength, cancellation);
            }
            else requestBody = Array.Empty<byte>();
        }
        catch (RequestTooLargeException)
        {
            await WriteSimpleResponseAsync(tlsStream, "413 Payload Too Large");
            return false;
        }

        string pathOnly = requestTarget.Split('?')[0];
        if (pathOnly == ScriptUrlPath)
        {
            byte[] currentScript = GetScript();
            if (requestMethod != "GET" || currentScript == null)
            {
                await WriteAsciiAsync(tlsStream, "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: " + (closeAfter ? "close" : "keep-alive") + "\r\n\r\n");
                return !closeAfter;
            }
            await WriteAsciiAsync(tlsStream, "HTTP/1.1 200 OK\r\nContent-Type: application/javascript; charset=utf-8\r\nCache-Control: no-store\r\nContent-Length: " +
                currentScript.Length.ToString(CultureInfo.InvariantCulture) + "\r\nConnection: " + (closeAfter ? "close" : "keep-alive") + "\r\n\r\n");
            await tlsStream.WriteAsync(currentScript, cancellation);
            if (Interlocked.Increment(ref scriptServedCount) <= 3) Log("script served (" + currentScript.Length + " bytes)");
            return !closeAfter;
        }

        bool rewritePage = requestMethod == "GET" && IsTvPage(requestTarget) && GetScript() != null;
        using var upstreamRequest = new HttpRequestMessage(new HttpMethod(requestMethod), new Uri("https://" + hostHeader + requestTarget, UriKind.Absolute));
        bool sendsBody = requestBody.Length > 0 || HasRequestBody(requestHeaders) || (requestMethod != "GET" && requestMethod != "HEAD" && requestMethod != "OPTIONS");
        if (sendsBody) upstreamRequest.Content = new ByteArrayContent(requestBody);
        foreach (HeaderField field in requestHeaders)
        {
            if (HopByHopHeaders.Contains(field.Name) || connectionTokens.Contains(field.Name) ||
                field.Name.StartsWith("proxy-", StringComparison.OrdinalIgnoreCase) ||
                rewritePage && TvPageRequestDropped.Contains(field.Name)) continue;
            if (!upstreamRequest.Headers.TryAddWithoutValidation(field.Name, field.Value))
                upstreamRequest.Content?.Headers.TryAddWithoutValidation(field.Name, field.Value);
        }
        if (rewritePage) upstreamRequest.Headers.TryAddWithoutValidation("Accept-Encoding", "identity");

        HttpResponseMessage upstreamResponse;
        try
        {
            upstreamResponse = await upstreamClient.SendAsync(upstreamRequest, HttpCompletionOption.ResponseHeadersRead, cancellation);
        }
        catch (Exception problem) when (problem is HttpRequestException || problem is OperationCanceledException || problem is IOException)
        {
            if (Interlocked.Increment(ref upstreamFailureCount) <= 20) Log("upstream " + hostHeader + " failed: " + problem.GetType().Name + " " + problem.Message);
            await WriteSimpleResponseAsync(tlsStream, "502 Bad Gateway");
            return false;
        }
        using (upstreamResponse)
        {
            int statusCode = (int)upstreamResponse.StatusCode;
            string reasonPhrase = string.IsNullOrEmpty(upstreamResponse.ReasonPhrase) ? "Status" : upstreamResponse.ReasonPhrase.Replace("\r", "").Replace("\n", "");
            string mediaType = upstreamResponse.Content.Headers.ContentType?.MediaType ?? "";
            using Stream upstreamBody = await upstreamResponse.Content.ReadAsStreamAsync(cancellation);

            if (rewritePage && statusCode == 200 && mediaType.Contains("text/html", StringComparison.OrdinalIgnoreCase))
            {
                var pageStream = new MemoryStream();
                byte[] copyBuffer = new byte[16384];
                int readCount;
                while ((readCount = await upstreamBody.ReadAsync(copyBuffer, cancellation)) > 0)
                {
                    pageStream.Write(copyBuffer, 0, readCount);
                    if (pageStream.Length > MaxBodyBytes) { await WriteSimpleResponseAsync(tlsStream, "502 Bad Gateway"); return false; }
                }
                byte[] rawPage = pageStream.ToArray();
                string contentEncoding = string.Join(",", upstreamResponse.Content.Headers.ContentEncoding).Trim().ToLowerInvariant();
                byte[] plainPage = null;
                if (contentEncoding.Length == 0 || contentEncoding == "identity") plainPage = rawPage;
                else
                {
                    try { plainPage = Decompress(rawPage, contentEncoding); }
                    catch (Exception problem) when (problem is InvalidDataException || problem is IOException || problem is DllNotFoundException)
                    {
                        Log("TV page not rewritten (" + problem.Message + ")");
                    }
                }
                byte[] responsePage;
                var responseHead = new StringBuilder("HTTP/1.1 200 ").Append(reasonPhrase).Append("\r\n");
                if (plainPage == null)
                {
                    responsePage = rawPage;
                    foreach (var header in ResponseHeaders(upstreamResponse))
                        if (!HopByHopHeaders.Contains(header.Key) && !header.Key.Equals("alt-svc", StringComparison.OrdinalIgnoreCase))
                            AppendHeader(responseHead, header.Key, header.Value);
                }
                else
                {
                    string pageText = MetaPolicyPattern.Replace(Encoding.UTF8.GetString(plainPage), "");
                    string scriptTag = "<script src=\"" + ScriptUrlPath + "?v=" + Uri.EscapeDataString(options.ScriptVersion) + "\"></script>";
                    Match bodyCloseMatch = BodyClosePattern.Match(pageText);
                    bool tagBeforeBodyClose = bodyCloseMatch.Success;
                    pageText = tagBeforeBodyClose ? pageText.Insert(bodyCloseMatch.Index, scriptTag) : pageText + scriptTag;
                    responsePage = Encoding.UTF8.GetBytes(pageText);
                    foreach (var header in ResponseHeaders(upstreamResponse))
                        if (!HopByHopHeaders.Contains(header.Key) && !TvPageResponseDropped.Contains(header.Key) &&
                            !header.Key.Equals("alt-svc", StringComparison.OrdinalIgnoreCase))
                            AppendHeader(responseHead, header.Key, header.Value);
                    responseHead.Append("Content-Security-Policy: ").Append(PagePolicy).Append("\r\n");
                    responseHead.Append("Cache-Control: no-store, no-cache, must-revalidate\r\n");
                    Interlocked.Increment(ref pageCount);
                    Interlocked.Exchange(ref lastPageUnix, DateTimeOffset.UtcNow.ToUnixTimeSeconds());
                    Log("TV page rewritten (" + responsePage.Length + " bytes" + (tagBeforeBodyClose ? "" : ", no </body>: tag appended") + ")");
                }
                responseHead.Append("Content-Length: ").Append(responsePage.Length.ToString(CultureInfo.InvariantCulture)).Append("\r\n");
                responseHead.Append("Connection: ").Append(closeAfter ? "close" : "keep-alive").Append("\r\n\r\n");
                await WriteAsciiAsync(tlsStream, responseHead.ToString());
                await tlsStream.WriteAsync(responsePage, cancellation);
                return !closeAfter;
            }

            bool withoutBody = requestMethod == "HEAD" || statusCode < 200 || statusCode == 204 || statusCode == 304;
            long? declaredLength = upstreamResponse.Content.Headers.ContentLength;
            bool chunkedToClient = !withoutBody && !declaredLength.HasValue && clientIsHttp11;
            bool closeBecauseUnframed = !withoutBody && !declaredLength.HasValue && !clientIsHttp11;
            bool closeConnection = closeAfter || closeBecauseUnframed;
            var passHead = new StringBuilder("HTTP/1.1 ").Append(statusCode.ToString(CultureInfo.InvariantCulture)).Append(' ').Append(reasonPhrase).Append("\r\n");
            foreach (var header in ResponseHeaders(upstreamResponse))
                if (!HopByHopHeaders.Contains(header.Key) && !header.Key.Equals("alt-svc", StringComparison.OrdinalIgnoreCase))
                    AppendHeader(passHead, header.Key, header.Value);
            if (declaredLength.HasValue && (statusCode != 204 && statusCode >= 200))
                passHead.Append("Content-Length: ").Append(declaredLength.Value.ToString(CultureInfo.InvariantCulture)).Append("\r\n");
            if (chunkedToClient) passHead.Append("Transfer-Encoding: chunked\r\n");
            passHead.Append("Connection: ").Append(closeConnection ? "close" : "keep-alive").Append("\r\n\r\n");
            await WriteAsciiAsync(tlsStream, passHead.ToString());
            if (withoutBody) return !closeConnection;

            byte[] relayBuffer = ArrayPool<byte>.Shared.Rent(16384);
            try
            {
                long forwardedBytes = 0;
                int readCount;
                while ((readCount = await upstreamBody.ReadAsync(relayBuffer.AsMemory(0, 16384), cancellation)) > 0)
                {
                    if (chunkedToClient)
                    {
                        await WriteAsciiAsync(tlsStream, readCount.ToString("x", CultureInfo.InvariantCulture) + "\r\n");
                        await tlsStream.WriteAsync(relayBuffer.AsMemory(0, readCount), cancellation);
                        await WriteAsciiAsync(tlsStream, "\r\n");
                    }
                    else await tlsStream.WriteAsync(relayBuffer.AsMemory(0, readCount), cancellation);
                    forwardedBytes += readCount;
                }
                if (chunkedToClient) await WriteAsciiAsync(tlsStream, "0\r\n\r\n");
                // a body shorter than announced cannot be completed: the app must see the connection end
                if (declaredLength.HasValue && forwardedBytes != declaredLength.Value) return false;
            }
            finally { ArrayPool<byte>.Shared.Return(relayBuffer); }
            return !closeConnection;
        }
    }

    private static bool HasRequestBody(List<HeaderField> requestHeaders) =>
        requestHeaders.Any(field => field.Name.Equals("transfer-encoding", StringComparison.OrdinalIgnoreCase) ||
            field.Name.Equals("content-length", StringComparison.OrdinalIgnoreCase) && field.Value != "0");

    private static void AppendHeader(StringBuilder headBuilder, string headerName, string headerValue)
    {
        if (headerName.IndexOfAny(new[] { '\r', '\n', ':' }) >= 0 || headerValue.IndexOfAny(new[] { '\r', '\n' }) >= 0) return;
        headBuilder.Append(headerName).Append(": ").Append(headerValue).Append("\r\n");
    }
}

internal static class Program
{
    private static async Task<int> Main(string[] arguments)
    {
        ProxyOptions proxyOptions;
        try { proxyOptions = ProxyOptions.Parse(arguments); }
        catch (ArgumentException problem) { Console.Error.WriteLine(problem.Message); return 64; }
        TaskScheduler.UnobservedTaskException += (sender, eventArguments) => eventArguments.SetObserved();
        return await new YouTubeProxy(proxyOptions).RunAsync();
    }
}
