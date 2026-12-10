typedef unsigned int u32;
typedef unsigned char u8;

struct job {
    const u8 *src;       /* ELF file bytes, in high memory */
    u32 copy_size;       /* file size */
    u32 map_size;        /* virtual span to map at 0x10000 */
    u32 stack;           /* initial SP value */
    u32 entry;           /* ELF entry point */
};

#define SYS_EXIT  1
#define SYS_MMAP2 192
#define BASE      0x10000u
#define PROT_RWX  7u
#define MAP_FIXED_PRIVATE_ANON 0x32u  /* MAP_PRIVATE|MAP_ANONYMOUS|MAP_FIXED */

static inline long sys_mmap2(unsigned long addr, unsigned long len, unsigned long prot,
                             unsigned long flags, long fd, unsigned long pgoff)
{
    register long r0 asm("r0") = (long)addr;
    register long r1 asm("r1") = (long)len;
    register long r2 asm("r2") = (long)prot;
    register long r3 asm("r3") = (long)flags;
    register long r4 asm("r4") = fd;
    register long r5 asm("r5") = (long)pgoff;
    register long r7 asm("r7") = SYS_MMAP2;
    asm volatile("svc #0" : "+r"(r0)
                 : "r"(r1), "r"(r2), "r"(r3), "r"(r4), "r"(r5), "r"(r7)
                 : "memory");
    return r0;
}

static inline void sys_exit(int code)
{
    register long r0 asm("r0") = code;
    register long r7 asm("r7") = SYS_EXIT;
    asm volatile("svc #0" : : "r"(r0), "r"(r7) : "memory");
    __builtin_unreachable();
}

void load_and_jump(struct job *j)
{
    long r = sys_mmap2(BASE, j->map_size, PROT_RWX, MAP_FIXED_PRIVATE_ANON, -1, 0);
    if (r < 0)
        sys_exit(111);

    volatile u32 *d = (volatile u32 *)BASE;
    const u32 *s = (const u32 *)j->src;
    u32 words = j->copy_size >> 2;
    u32 i;
    for (i = 0; i < words; i++)
        d[i] = s[i];
    u32 tail = j->copy_size & 3u;
    if (tail) {
        volatile u8 *db = (volatile u8 *)(BASE + (words << 2));
        const u8 *sb = j->src + (words << 2);
        for (i = 0; i < tail; i++)
            db[i] = sb[i];
    }

    asm volatile("mov sp, %0\n\tbx %1\n\t" : : "r"(j->stack), "r"(j->entry) : "memory");
    __builtin_unreachable();
}
