/*! three.js r187 | MIT License | Copyright (c) 2010-2026 three.js authors | https://github.com/mrdoob/three.js/blob/dev/LICENSE */
// The parts of three.js (MIT, r187) the 3D map uses, bundled into the page so the map works offline.
// Colour management is switched off and light intensities are scaled in the engine, so the map looks
// as it did with three.js r128.
import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color,
  ColorManagement, CurvePath, DirectionalLight, Fog, Group, Line, LineBasicMaterial, LineCurve3,
  LineDashedMaterial, LineSegments, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, OctahedronGeometry, PerspectiveCamera, Points, PointsMaterial, Scene,
  SphereGeometry, Sprite, SpriteMaterial, TubeGeometry, Vector3, WebGLRenderer, REVISION,
} from 'three';
ColorManagement.enabled = false;
export const T = {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color,
  CurvePath, DirectionalLight, Fog, Group, Line, LineBasicMaterial, LineCurve3, LineDashedMaterial,
  LineSegments, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  OctahedronGeometry, PerspectiveCamera, Points, PointsMaterial, Scene, SphereGeometry, Sprite,
  SpriteMaterial, TubeGeometry, Vector3, WebGLRenderer, REVISION,
};
