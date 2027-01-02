// Only the Mac has a menu bar outside the window.
#include <stdint.h>
#include <stddef.h>
int32_t codered_menubar_set(const uint8_t *spec, size_t len) { (void)spec; (void)len; return 0; }
int32_t codered_menubar_raise(void) { return 0; }
int32_t codered_menubar_zoom(void) { return 0; }
int32_t codered_menubar_shape(int32_t shape) { (void)shape; return 0; }
uint32_t codered_menubar_take(void) { return 0; }
