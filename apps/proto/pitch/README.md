# Pitch

Listens to a violin and shows how close each note is to where it should be. A prototype: static
files, no build step. The sound never leaves the device.

- `pitch.js` finds the pitch of a frame of sound, `follow.js` follows the player through the notes and
  scores them, and `music.js` knows scales and where notes lie on the violin. None of them touch the page.
- `sound.js` is the microphone, the reference tone and the demo player. `draw.js` draws the staff, the
  pitch lane and the fingerboard. `app.js` joins it all up.
- `node build/test.mjs` checks the first three on made-up violin sound. It has not replaced trying it on a
  real violin. `--wav <file>` also writes a badly tuned scale, to use as a pretend microphone.

Scales are judged against equal temperament (a piano's notes); open strings against perfect fifths from A.
