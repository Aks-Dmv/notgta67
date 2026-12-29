// World positions are in cells relative to spawn. All scenery is under one
// origin, while the Captain and UI are siblings outside the translated map.
export class Camera {
    world;
    constructor(surface) {
        this.world = surface.querySelector('.world');
        const resize = () => {
            const viewport = window.visualViewport;
            if (viewport && viewport.scale !== 1)
                return;
            surface.style.setProperty('--mid-y', ((viewport?.height ?? window.innerHeight) / 2) + 'px');
        };
        window.visualViewport?.addEventListener('resize', resize);
        window.addEventListener('resize', resize);
        window.addEventListener('pageshow', resize);
        resize();
    }
    follow(x, y) {
        this.world.style.transform = 'translate3d(' + (-x) + 'em,' + (-y) + 'em,0)';
    }
}
