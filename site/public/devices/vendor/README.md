# Vendored viewer

`model-viewer.min.js` is the published browser bundle of `@google/model-viewer`
4.4.0 (`dist/model-viewer.min.js` from the npm package, Apache-2.0, licence in
`LICENSE-model-viewer.txt`). One comment line was added at the top,
`/* eslint-disable */`. Nothing else is changed.

It is self-contained. The models on the page use no compressed glTF extension,
so the viewer fetches no decoder from another host.
