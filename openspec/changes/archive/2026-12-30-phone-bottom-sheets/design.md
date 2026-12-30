# Design

Measured on the emulator (API 37): the keyboard shrinks only the visual viewport (914 → 578 CSS px); `innerHeight`, `100dvh` and the dialog keep their height, and `interactive-widget=resizes-content` has no effect in the WebView. Hence the CSS variable.
