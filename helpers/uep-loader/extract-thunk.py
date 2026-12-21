#!/usr/bin/env python3
# Prints the .text base64 of an ARM relocatable object, for THUNK_B64 in Program.cs.
import base64, struct, sys

def main(path):
    data = open(path, 'rb').read()
    shoff = struct.unpack_from('<I', data, 32)[0]
    shentsize, shnum, shstrndx = struct.unpack_from('<HHH', data, 46)

    def sh(i):
        return struct.unpack_from('<IIIIIIIIII', data, shoff + i * shentsize)

    shstr = sh(shstrndx)
    names = data[shstr[4]:shstr[4] + shstr[5]]
    for i in range(shnum):
        name, typ, flags, addr, off, size, link, info, align, entsize = sh(i)
        end = names.find(b'\0', name)
        if names[name:end] == b'.text':
            blob = data[off:off + size]
            print('text length:', len(blob))
            print(base64.b64encode(blob).decode())
            return
    raise SystemExit('no .text section')

if __name__ == '__main__':
    main(sys.argv[1])
