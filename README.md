# OneWith U education consultancy

Live website: https://onewith-u.vercel.app/

Open a terminal in this folder and run `python3 -m http.server 3000 --bind 127.0.0.1` (Windows users can use `py` instead of `python3`). Visit http://127.0.0.1:3000/ in your browser. Stop the server with Ctrl+C. Use HTTP so the browser can load the globe textures and photo credits. No build step is needed.

## Editing the website

- index.html contains the page, base styles, featured universities, services and counselling form.
- premium.css and premium.js control responsive styling, video, search, saved destinations and animations.
- places.js supplies the 42 destinations. The file named places is a reference copy. Keep destination order aligned with globe.js and regions.png.
- globe.js renders earth.jpg, maps regions.png to countries and handles mouse and touch selection.
- Keep media, fonts and credit files alongside index.html when deploying to static hosting.

Saved destinations stay in the browser. The counselling form previews a request locally. Connect a booking service before accepting appointments.

## Media

Campus footage and stills come from Mixkit (4503, 28320, 4794, 4560 and 4519). Other service photos come from Unsplash. Destination and university photo source links are in places.js and the university text files. Country boundaries and label points come from Natural Earth 1:50m. The Earth texture comes from the Three.js examples. Fonts are DM Sans and Instrument Serif. Review individual media licenses and attribution requirements before public release.
