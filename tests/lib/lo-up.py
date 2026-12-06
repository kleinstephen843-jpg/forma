#!/usr/bin/env python3
# Brings the loopback network up inside a fresh network namespace (made by `unshare -n`), then runs the command given.
# Each test part gets its own private 127.0.0.1, so two parts can use the same ports at the same time.
import fcntl, os, socket, struct, sys
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
fl = struct.unpack('16sH14s', fcntl.ioctl(s, 0x8913, struct.pack('16sH14s', b'lo', 0, b'')))[1]
fcntl.ioctl(s, 0x8914, struct.pack('16sH14s', b'lo', fl | 1, b''))
os.execvp(sys.argv[1], sys.argv[1:])
