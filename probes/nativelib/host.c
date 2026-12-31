#include <stdio.h>
#include "exports.h"
int main(void) {
    const uint8_t s[] = "x\ny\nz\n";
    uint32_t a = probe_add(2, 3);
    uint64_t n = probe_count_lines(s, sizeof(s) - 1);
    printf("add=%u lines=%llu\n", a, (unsigned long long)n);
    return (a == 5 && n == 3) ? 0 : 1;
}
