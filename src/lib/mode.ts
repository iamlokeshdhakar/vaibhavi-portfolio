/**
 * Runs before the first paint and decides once which thread this device gets.
 * Computers with a mouse or trackpad and a graphics card get 3D, ordinary laptops included. It adjusts itself from there.
 * Phones, tablets, very old computers, data saving and reduced motion get the 2D thread and never download Three.js.
 * Add ?look=full or ?look=light to an address to see either one.
 */
export const MODE_SCRIPT = `(function(c){c.add("js");try{var q=/[?&]look=(full|light)/.exec(location.search),n=navigator,m=function(s){return matchMedia(s).matches},ok=q?q[1]=="full":m("(hover:hover) and (pointer:fine)")&&!m("(any-pointer:coarse) and (max-width:1100px)")&&innerWidth>=760&&(n.hardwareConcurrency||4)>=4&&!(n.deviceMemory<4)&&!(n.connection&&n.connection.saveData)&&!m("(prefers-reduced-motion:reduce)");if(ok&&!q){var g=document.createElement("canvas").getContext("webgl2");ok=!!g;if(g){var i=g.getExtension("WEBGL_debug_renderer_info"),r=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):"";if(/swiftshader|llvmpipe|software|basic render/i.test(r))ok=false;var l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}if(ok)c.add("full")}catch(e){}})(document.documentElement.classList)`;
