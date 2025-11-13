const shader = document.getElementById('canvas');
const gl = shader.getContext('webgl2');
const regl = createREGL({ gl });

const draw = regl({
    frag: `
        precision mediump float;
        uniform float u_time;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;
        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution;
            vec2 mousePos = u_mouse.xy;
            mousePos.y = u_resolution.y-mousePos.y;
            vec3 color = 0.5 + 0.5 * cos(u_time + uv.xyx + vec3(0,2,4));
            if(distance(mousePos,gl_FragCoord.xy)<5.0)
            {
                color=vec3(1,1,1);
            }
            gl_FragColor = vec4(color, 1.0);
        }
    `,
    vert: `
        precision mediump float;
        attribute vec2 position;
        void main() {
            gl_Position = vec4(position, 0, 1);
        }
    `,
    attributes: {
        position: [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
        ]
    },
    elements: [
        [0, 1, 2],
        [0, 2, 3]
    ],
    uniforms: {
        u_time: ({ time }) => time,
        u_resolution: ({ viewportWidth, viewportHeight }) => [viewportWidth, viewportHeight],
        u_mouse: () => [mouseX, mouseY]
    }
});

regl.frame(() => {
  regl.clear({ color: [0, 0, 0, 1], depth: 1 });
  draw();
});