const canvas = document.getElementById("fluid-canvas");

const CONFIG = {
  rainbow: false,

  color: [0.45, 0.20, 1.0],

  size: 1,
  force: 1,
  swirl: 3,
  trail: 1,

  clickSplash: true,
  colorSpeed: 1,

  intensity: 1,
  momentum: 1,
  shading: 1,
  glow: 0,

  quality: "high",
  intro: true
};

const gl = canvas.getContext("webgl2", {
  alpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  premultipliedAlpha: false
});

if (
  gl &&
  gl.getExtension("EXT_color_buffer_float")
) {
  initializeFluid();
} else {
  console.warn(
    "Floating-point WebGL 2 is unavailable."
  );
}

function initializeFluid() {

  const reducedMotion = matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // Vertex shader

  const vertexShader = `#version 300 es

    precision highp float;

    in vec2 aPosition;
    out vec2 vUv;

    void main() {

      vUv = aPosition * 0.5 + 0.5;

      gl_Position = vec4(
        aPosition, 0.0, 1.0
      );

    }
  `;

  // Shared shader functions

  const common = `

    precision highp float;

    in vec2 vUv;
    out vec4 fragColor;

    uniform vec2 texelSize;

    vec4 sampleLinear(
      sampler2D tex,
      vec2 uv
    ) {

      vec2 st = uv / texelSize - 0.5;
      vec2 base = floor(st);
      vec2 f = fract(st);

      vec2 a = (base + 0.5) * texelSize;

      vec4 c00 = texture(tex, a);

      vec4 c10 = texture(
        tex, a + vec2(texelSize.x, 0.0)
      );

      vec4 c01 = texture(
        tex, a + vec2(0.0, texelSize.y)
      );

      vec4 c11 = texture(
        tex, a + texelSize
      );

      return mix(
        mix(c00, c10, f.x),
        mix(c01, c11, f.x),
        f.y
      );

    }

  `;

  // Ink and velocity injection

  const splatShader = `#version 300 es

    ${common}

    uniform sampler2D uTarget;

    uniform vec2 point;
    uniform vec3 color;

    uniform float radius;
    uniform float aspect;

    void main() {

      vec2 p = vUv - point;

      p.x *= aspect;

      float influence = exp(
        -dot(p, p) / radius
      );

      vec3 base = texture(
        uTarget, vUv
      ).rgb;

      fragColor = vec4(
        base + color * influence,
        1.0
      );

    }

  `;

  // Transport fluid through its velocity field

  const advectionShader = `#version 300 es

    ${common}

    uniform sampler2D uVelocity;
    uniform sampler2D uSource;

    uniform float dt;
    uniform float dissipation;

    void main() {

      vec2 velocity = sampleLinear(
        uVelocity, vUv
      ).xy;

      vec2 coord = vUv -
        dt * velocity * texelSize;

      vec4 result = sampleLinear(
        uSource, coord
      );

      fragColor = vec4(
        result.rgb /
        (1.0 + dissipation * dt),
        1.0
      );

    }

  `;

  // Calculate fluid rotation

  const curlShader = `#version 300 es

    ${common}

    uniform sampler2D uVelocity;

    void main() {

      float L = texture(
        uVelocity,
        vUv - vec2(texelSize.x, 0.0)
      ).y;

      float R = texture(
        uVelocity,
        vUv + vec2(texelSize.x, 0.0)
      ).y;

      float T = texture(
        uVelocity,
        vUv + vec2(0.0, texelSize.y)
      ).x;

      float B = texture(
        uVelocity,
        vUv - vec2(0.0, texelSize.y)
      ).x;

      float curl = R - L - T + B;

      fragColor = vec4(
        curl * 0.5, 0.0, 0.0, 1.0
      );

    }

  `;
    // Add swirling turbulence

  const vorticityShader = `#version 300 es

    ${common}

    uniform sampler2D uVelocity;
    uniform sampler2D uCurl;

    uniform float swirl;
    uniform float dt;

    void main() {

      float L = texture(
        uCurl,
        vUv - vec2(texelSize.x, 0.0)
      ).x;

      float R = texture(
        uCurl,
        vUv + vec2(texelSize.x, 0.0)
      ).x;

      float T = texture(
        uCurl,
        vUv + vec2(0.0, texelSize.y)
      ).x;

      float B = texture(
        uCurl,
        vUv - vec2(0.0, texelSize.y)
      ).x;

      float C = texture(
        uCurl, vUv
      ).x;

      vec2 force = 0.5 * vec2(
        abs(T) - abs(B),
        abs(L) - abs(R)
      );

      force /= length(force) + 0.0001;

      force *= swirl * C;

      vec2 velocity = texture(
        uVelocity, vUv
      ).xy;

      velocity += force * dt;

      velocity = clamp(
        velocity,
        vec2(-1000.0),
        vec2(1000.0)
      );

      fragColor = vec4(
        velocity, 0.0, 1.0
      );

    }

  `;

  // Calculate velocity divergence

  const divergenceShader = `#version 300 es

    ${common}

    uniform sampler2D uVelocity;

    void main() {

      float L = texture(
        uVelocity,
        vUv - vec2(texelSize.x, 0.0)
      ).x;

      float R = texture(
        uVelocity,
        vUv + vec2(texelSize.x, 0.0)
      ).x;

      float T = texture(
        uVelocity,
        vUv + vec2(0.0, texelSize.y)
      ).y;

      float B = texture(
        uVelocity,
        vUv - vec2(0.0, texelSize.y)
      ).y;

      float divergence =
        0.5 * (R - L + T - B);

      fragColor = vec4(
        divergence, 0.0, 0.0, 1.0
      );

    }

  `;
// Solve fluid pressure

  const pressureShader = `#version 300 es

    ${common}

    uniform sampler2D uPressure;
    uniform sampler2D uDivergence;

    void main() {

      float L = texture(
        uPressure,
        vUv - vec2(texelSize.x, 0.0)
      ).x;

      float R = texture(
        uPressure,
        vUv + vec2(texelSize.x, 0.0)
      ).x;

      float T = texture(
        uPressure,
        vUv + vec2(0.0, texelSize.y)
      ).x;

      float B = texture(
        uPressure,
        vUv - vec2(0.0, texelSize.y)
      ).x;

      float divergence = texture(
        uDivergence, vUv
      ).x;

      float pressure =
        (L + R + T + B - divergence)
        * 0.25;

      fragColor = vec4(
        pressure, 0.0, 0.0, 1.0
      );

    }

  `;

  // Remove pressure gradient from velocity

  const gradientShader = `#version 300 es

    ${common}

    uniform sampler2D uPressure;
    uniform sampler2D uVelocity;

    void main() {

      float L = texture(
        uPressure,
        vUv - vec2(texelSize.x, 0.0)
      ).x;

      float R = texture(
        uPressure,
        vUv + vec2(texelSize.x, 0.0)
      ).x;

      float T = texture(
        uPressure,
        vUv + vec2(0.0, texelSize.y)
      ).x;

      float B = texture(
        uPressure,
        vUv - vec2(0.0, texelSize.y)
      ).x;

      vec2 velocity = texture(
        uVelocity, vUv
      ).xy;

      velocity -= 0.5 * vec2(
        R - L, T - B
      );

      fragColor = vec4(
        velocity, 0.0, 1.0
      );

    }

  `;
