@ thunk.S - native ARM EABI step embedded as THUNK_B64 in Program.cs.
@
@ This is the authoritative source of the 172-byte blob. It is deliberately plain
@ ARM instructions (no C library, no headers, no relocations and no literal pool).
@ It maps anonymous RWX memory at 0x10000 (mmap2), copies the ELF file image there,
@ loads the initial SP and enters the ELF at its e_entry.
@
@ struct job (at r0):
@   +0  const u8 *src       ELF file bytes in high memory
@   +4  u32 copy_size       file size in bytes
@   +8  u32 map_size        virtual span to map at 0x10000
@   +12 u32 stack           initial SP value
@   +16 u32 entry           ELF entry point
@
@ Build: clang --target=armv7-linux-gnueabihf -march=armv7-a -mfloat-abi=soft -nostdlib -c thunk.S -o thunk.o
@ Then extract the .text section (build-uep-loader-helper.cjs and extract-thunk.py do this).
        .syntax unified
        .arm
        .text
        .globl load_and_jump
        .type load_and_jump, %function
load_and_jump:
        mov     r12, r0                 @ r12 = job; r12 is callee-saved across mmap2
        ldr     r1, [r0, #8]            @ length = job->map_size
        mov     r0, #65536              @ addr = 0x10000 (ELF link base)
        mov     r2, #7                  @ PROT_READ | PROT_WRITE | PROT_EXEC
        mov     r3, #50                 @ MAP_PRIVATE | MAP_ANONYMOUS | MAP_FIXED
        mvn     r4, #0                  @ fd = -1
        mov     r5, #0                  @ pgoff = 0
        mov     r7, #192                @ __NR_mmap2 on ARM EABI
        svc     #0
        cmn     r0, #1                  @ mmap returns a small negative errno on failure
        ble     .Lfail
        ldr     r1, [r12, #4]           @ r1 = copy_size
        ldr     lr, [r12]               @ lr = src
        lsrs    r2, r1, #2              @ r2 = whole words, flags from count
        mov     r0, r1
        beq     .Ltail
        mov     r3, #65536              @ r3 = destination
        mov     r0, lr                  @ r0 = source
.Lcopy_words:
        ldr     r4, [r0], #4
        subs    r2, r2, #1
        str     r4, [r3], #4
        bne     .Lcopy_words
        ldr     r0, [r12, #4]           @ r0 = copy_size for the tail
.Ltail:
        ands    r0, r0, #3              @ remaining bytes (0..3)
        beq     .Ljump
        bic     r1, r1, #3              @ r1 = byte offset of the tail
        mov     r3, #65536
        cmp     r0, #1
        ldrb    r2, [lr, r1]!           @ first tail byte; r1 now destination source offset
        strb    r2, [r1, r3]!
        beq     .Ljump
        ldrb    r2, [lr, #1]
        cmp     r0, #2
        strb    r2, [r1, #1]
        ldrbne  r0, [lr, #2]
        strbne  r0, [r1, #2]
.Ljump:
        ldr     r0, [r12, #12]          @ initial stack pointer
        ldr     r1, [r12, #16]          @ ELF entry point
        mov     sp, r0
        bx      r1
.Lfail:
        mov     r0, #111                @ exit(111): mmap failed
        mov     r7, #1                  @ __NR_exit
        svc     #0
        .size load_and_jump, .-load_and_jump
        .section .note.GNU-stack,"",%progbits
