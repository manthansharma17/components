const canvas = document.getElementById("fluid-canvas");


const CONFIG = {
  rainbow: false,

  color: [0.85, 0.80, 1.0],

  size: 0.5,
  force: 0.5,
  swirl: 2,
  trail: 1,

  clickSplash: true,
  colorSpeed: 1,

  intensity: 0.45,
  momentum: 1.1,
  shading: 0.3,
  glow: 0.2,

  quality: "high",
  intro: false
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

   // Final visual rendering

  const displayShader = `#version 300 es

    ${common}

    uniform sampler2D uDye;

    uniform float intensity;
    uniform float shading;
    uniform float glow;

    void main() {

      vec3 color = sampleLinear(
        uDye, vUv
      ).rgb;

      float L = length(texture(
        uDye,
        vUv - vec2(texelSize.x, 0.0)
      ).rgb);

      float R = length(texture(
        uDye,
        vUv + vec2(texelSize.x, 0.0)
      ).rgb);

      float T = length(texture(
        uDye,
        vUv + vec2(0.0, texelSize.y)
      ).rgb);

      float B = length(texture(
        uDye,
        vUv - vec2(0.0, texelSize.y)
      ).rgb);

      vec3 normal = normalize(
        vec3(R - L, T - B, 0.5)
      );

      float light = clamp(
        dot(normal, vec3(0.0, 0.0, 1.0)),
        0.55,
        1.0
      );

      color *= mix(
        1.0, light, clamp(shading, 0.0, 1.0)
      );

      color *= intensity;

      color += color * color * glow;

      color = 1.0 - exp(-color);

     float density = max(
  color.r,
  max(color.g, color.b)
);

// Soft, translucent smoke
float alpha = pow(
  clamp(density, 0.0, 1.0),
  1.2
) * 0.45;

  // Blend towards a soft white mist
vec3 smokeColor = mix(
  color / max(density, 0.0001),
  vec3(0.95, 0.93, 1.0),
  0.65
);

fragColor = vec4(smokeColor, alpha);

    }

  `;

  // Compile GLSL shaders

  function compileShader(type, source) {

    const shader = gl.createShader(type);

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(
      shader, gl.COMPILE_STATUS
    )) {
      throw new Error(
        gl.getShaderInfoLog(shader)
      );
    }

    return shader;

  }

  function createProgram(source) {

    const program = gl.createProgram();

    const vs = compileShader(
      gl.VERTEX_SHADER,
      vertexShader
    );

    const fs = compileShader(
      gl.FRAGMENT_SHADER,
      source
    );

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(
      program, gl.LINK_STATUS
    )) {
      throw new Error(
        gl.getProgramInfoLog(program)
      );
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    const uniforms = {};

    const count = gl.getProgramParameter(
      program, gl.ACTIVE_UNIFORMS
    );

    for (let i = 0; i < count; i++) {

      const info = gl.getActiveUniform(
        program, i
      );

      uniforms[info.name] =
        gl.getUniformLocation(
          program, info.name
        );

    }

    return { program, uniforms };

  }

  const programs = {
    splat: createProgram(splatShader),
    advection: createProgram(advectionShader),
    curl: createProgram(curlShader),
    vorticity: createProgram(vorticityShader),
    divergence: createProgram(divergenceShader),
    pressure: createProgram(pressureShader),
    gradient: createProgram(gradientShader),
    display: createProgram(displayShader)
  };

  // Full-screen quad

  const buffer = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

  gl.bufferData(
    gl.ARRAY_BUFFER,

    new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]),

    gl.STATIC_DRAW
  );

  gl.disable(gl.BLEND);

  // Framebuffer creation

  function createFBO(width, height) {

    const texture = gl.createTexture();

    gl.bindTexture(gl.TEXTURE_2D, texture);

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.NEAREST
    );

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MAG_FILTER,
      gl.NEAREST
    );

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_S,
      gl.CLAMP_TO_EDGE
    );

    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_T,
      gl.CLAMP_TO_EDGE
    );

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      width,
      height,
      0,
      gl.RGBA,
      gl.HALF_FLOAT,
      null
    );

    const fbo = gl.createFramebuffer();

    gl.bindFramebuffer(
      gl.FRAMEBUFFER, fbo
    );

    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0
    );

    if (
      gl.checkFramebufferStatus(
        gl.FRAMEBUFFER
      ) !== gl.FRAMEBUFFER_COMPLETE
    ) {
      throw new Error(
        "Fluid framebuffer is incomplete."
      );
    }

    gl.viewport(0, 0, width, height);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return {
      texture,
      fbo,
      width,
      height
    };

  }

  function createDoubleFBO(width, height) {

    return {

      read: createFBO(width, height),

      write: createFBO(width, height),

      swap() {

        [this.read, this.write] =
          [this.write, this.read];

      }

    };

  }

  // GPU simulation quality

  const qualitySettings = {
    low: 128,
    medium: 256,
    high: 384,
    ultra: 512
  };

  const resolution =
    qualitySettings[CONFIG.quality] || 256;

  const aspect =
    window.innerWidth / window.innerHeight;

  const simWidth = aspect >= 1
    ? Math.round(resolution * aspect)
    : resolution;

  const simHeight = aspect >= 1
    ? resolution
    : Math.round(resolution / aspect);

  const maxTextureSize = gl.getParameter(
    gl.MAX_TEXTURE_SIZE
  );

  const width = Math.min(
    simWidth, maxTextureSize, 1536
  );

  const height = Math.min(
    simHeight, maxTextureSize, 1536
  );

  const velocity = createDoubleFBO(
    width, height
  );

  const dye = createDoubleFBO(
    width, height
  );

  const pressure = createDoubleFBO(
    width, height
  );

  const curl = createFBO(width, height);

  const divergence = createFBO(
    width, height
  );

  // Bind a shader program

  function use(program) {

    gl.useProgram(program.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    const location = gl.getAttribLocation(
      program.program,
      "aPosition"
    );

    gl.enableVertexAttribArray(location);

    gl.vertexAttribPointer(
      location,
      2,
      gl.FLOAT,
      false,
      0,
      0
    );

    gl.uniform2f(
      program.uniforms.texelSize,
      1 / width,
      1 / height
    );

    return program.uniforms;

  }

  // Attach a texture to a shader

  function bindTexture(
    location,
    target,
    unit
  ) {

    gl.activeTexture(
      gl.TEXTURE0 + unit
    );

    gl.bindTexture(
      gl.TEXTURE_2D,
      target.texture
    );

    gl.uniform1i(location, unit);

  }

  // Render a full-screen shader pass

  function blit(target = null) {

    gl.bindFramebuffer(
      gl.FRAMEBUFFER,
      target ? target.fbo : null
    );

    gl.viewport(
      0,
      0,
      target ? target.width : canvas.width,
      target ? target.height : canvas.height
    );

    gl.drawArrays(
      gl.TRIANGLE_STRIP,
      0,
      4
    );

  }

  // Rainbow color generator

  function getColor() {

    if (!CONFIG.rainbow) {
      return CONFIG.color;
    }

    const t =
      performance.now() *
      0.001 *
      CONFIG.colorSpeed;

    return [
      0.5 + 0.5 * Math.sin(t),
      0.5 + 0.5 * Math.sin(t + 2.094),
      0.5 + 0.5 * Math.sin(t + 4.188)
    ];

  }

  // Inject velocity and ink

  function splat(x, y, dx, dy, color, scale = 1) {

    const u = use(programs.splat);

    gl.uniform1f(
      u.aspect,
      canvas.width / canvas.height
    );

    gl.uniform2f(u.point, x, y);

    gl.uniform1f(
      u.radius,
      0.0008 * CONFIG.size * scale
    );

    // Inject movement into velocity field

    bindTexture(
      u.uTarget,
      velocity.read,
      0
    );

    gl.uniform3f(
      u.color,
      dx * CONFIG.force,
      dy * CONFIG.force,
      0
    );

    blit(velocity.write);
    velocity.swap();

    // Inject color into dye field

    bindTexture(
      u.uTarget,
      dye.read,
      0
    );

    gl.uniform3f(
      u.color,
      color[0] * 0.65,
      color[1] * 0.65,
      color[2] * 0.65
    );

    blit(dye.write);
    dye.swap();

  }

  // Fluid simulation

  function step(dt) {

    let u;

    // 1. Calculate curl

    u = use(programs.curl);

    bindTexture(
      u.uVelocity, velocity.read, 0
    );

    blit(curl);

    // 2. Apply swirling force

    u = use(programs.vorticity);

    bindTexture(
      u.uVelocity, velocity.read, 0
    );

    bindTexture(u.uCurl, curl, 1);

    gl.uniform1f(
      u.swirl, CONFIG.swirl * 12
    );

    gl.uniform1f(u.dt, dt);

    blit(velocity.write);
    velocity.swap();

    // 3. Calculate divergence

    u = use(programs.divergence);

    bindTexture(
      u.uVelocity, velocity.read, 0
    );

    blit(divergence);

    // 4. Pressure solver

    u = use(programs.pressure);

    bindTexture(
      u.uDivergence, divergence, 1
    );

    const iterations =
      CONFIG.quality === "low" ? 10 : 20;

    for (let i = 0; i < iterations; i++) {

      bindTexture(
        u.uPressure, pressure.read, 0
      );

      blit(pressure.write);
      pressure.swap();

    }

    // 5. Remove pressure gradient

    u = use(programs.gradient);

    bindTexture(
      u.uPressure, pressure.read, 0
    );

    bindTexture(
      u.uVelocity, velocity.read, 1
    );

    blit(velocity.write);
    velocity.swap();

    // 6. Advect velocity

    u = use(programs.advection);

    gl.uniform1f(u.dt, dt);

    gl.uniform1f(
      u.dissipation,
      0.7 / Math.max(CONFIG.momentum, 0.01)
    );

    bindTexture(
      u.uVelocity, velocity.read, 0
    );

    bindTexture(
      u.uSource, velocity.read, 1
    );

    blit(velocity.write);
    velocity.swap();

    // 7. Advect colored ink

    gl.uniform1f(
      u.dissipation,
      0.9 / Math.max(CONFIG.trail, 0.01)
    );

    bindTexture(
      u.uVelocity, velocity.read, 0
    );

    bindTexture(
      u.uSource, dye.read, 1
    );

    blit(dye.write);
    dye.swap();

  }

  // Render fluid to screen

  function render() {

    const u = use(programs.display);

    bindTexture(u.uDye, dye.read, 0);

    gl.uniform1f(
      u.intensity, CONFIG.intensity
    );

    gl.uniform1f(
      u.shading, CONFIG.shading
    );

    gl.uniform1f(
      u.glow, CONFIG.glow
    );

    blit();

  }

  // Canvas resize

  function resize() {

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = Math.round(
      window.innerWidth * dpr
    );

    canvas.height = Math.round(
      window.innerHeight * dpr
    );

  }

  resize();

  window.addEventListener("resize", resize);
  // Pointer tracking

  let pointer = null;
  let pendingSplats = [];

  window.addEventListener(
    "pointermove",
    event => {

      if (reducedMotion.matches) return;
      if (!event.isPrimary) return;

      const x =
        event.clientX / window.innerWidth;

      const y =
        1 - event.clientY / window.innerHeight;

      if (!pointer) {

        pointer = { x, y };

        return;

      }

      const dx = x - pointer.x;
      const dy = y - pointer.y;

      const distance = Math.hypot(dx, dy);

      const steps = Math.min(
        12,
        Math.max(
          1,
          Math.ceil(distance / 0.015)
        )
      );

      for (let i = 1; i <= steps; i++) {

        const t = i / steps;

        pendingSplats.push({
          x: pointer.x + dx * t,
          y: pointer.y + dy * t,

          dx: dx * width * 35 / steps,
          dy: dy * height * 35 / steps,

          color: getColor(),
          scale: 1
        });

      }

      pointer = { x, y };

      if (pendingSplats.length > 60) {
        pendingSplats.splice(
          0, pendingSplats.length - 60
        );
      }

    },
    { passive: true }
  );

  // Click splash

  window.addEventListener(
    "pointerdown",
    event => {

      if (!CONFIG.clickSplash) return;
      if (reducedMotion.matches) return;

      const x =
        event.clientX / window.innerWidth;

      const y =
        1 - event.clientY / window.innerHeight;

      for (let i = 0; i < 8; i++) {

        const angle =
          i / 8 * Math.PI * 2;

        pendingSplats.push({

          x: x + Math.cos(angle) * 0.012,
          y: y + Math.sin(angle) * 0.012,

          dx: Math.cos(angle) * 220,
          dy: Math.sin(angle) * 220,

          color: getColor(),
          scale: 1.5

        });

      }

    }
  );

  function resetPointer() {
    pointer = null;
  }

  document.documentElement.addEventListener(
    "pointerleave",
    resetPointer
  );

  window.addEventListener(
    "pointercancel",
    resetPointer
  );

  window.addEventListener(
    "pointerup",
    event => {
      if (event.pointerType !== "mouse") {
        resetPointer();
      }
    }
  );

  window.addEventListener(
    "blur",
    resetPointer
  );

  // Initial splash

  if (CONFIG.intro && !reducedMotion.matches) {

    for (let i = 0; i < 5; i++) {

      const angle = i * Math.PI * 2 / 5;

      pendingSplats.push({

        x: 0.5 + Math.cos(angle) * 0.08,
        y: 0.5 + Math.sin(angle) * 0.08,

        dx: Math.cos(angle) * 180,
        dy: Math.sin(angle) * 180,

        color: getColor(),
        scale: 2

      });

    }

  }

  // Main animation loop

  let lastTime = performance.now();
  let frame = null;

  function animate(time) {

    frame = null;

    if (reducedMotion.matches) return;

    const dt = Math.min(
      (time - lastTime) / 1000,
      0.033
    );

    lastTime = time;

    // Process queued pointer interactions

    const splats = pendingSplats.splice(0);

    for (const s of splats) {

      splat(
        s.x,
        s.y,
        s.dx,
        s.dy,
        s.color,
        s.scale
      );

    }

    step(dt);
    render();

    frame = requestAnimationFrame(animate);

  }

  function start() {

    if (
      frame === null &&
      !reducedMotion.matches
    ) {

      lastTime = performance.now();

      frame = requestAnimationFrame(animate);

    }

  }

  reducedMotion.addEventListener(
    "change",
    () => {

      if (reducedMotion.matches) {

        if (frame !== null) {
          cancelAnimationFrame(frame);
        }

        frame = null;
        pendingSplats = [];

        gl.bindFramebuffer(
          gl.FRAMEBUFFER, null
        );

        gl.clear(gl.COLOR_BUFFER_BIT);

      } else {

        start();

      }

    }
  );

  start();

}