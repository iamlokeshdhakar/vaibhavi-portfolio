/**
 * Runs before the first paint and decides once which thread this device gets.
 * 3D is the exception: a mouse, a big window, a strong processor and a real graphics card.
 * Phones, tablets, older laptops, data saving and reduced motion get the 2D thread and never download Three.js.
 * Add ?look=full or ?look=light to an address to see either one.
 */
export const MODE_SCRIPT = `(function(c){c.add("js");try{var q=/[?&]look=(full|light)/.exec(location.search),n=navigator,m=function(s){return matchMedia(s).matches},ok=q?q[1]=="full":m("(hover:hover) and (pointer:fine)")&&!m("(any-pointer:coarse) and (max-width:1100px)")&&innerWidth>=900&&(n.hardwareConcurrency||0)>=8&&!(n.deviceMemory<8)&&!(n.connection&&n.connection.saveData)&&!m("(prefers-reduced-motion:reduce)");if(ok&&!q){var g=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:true});ok=!!g;if(g){var i=g.getExtension("WEBGL_debug_renderer_info"),r=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):"";if(/swiftshader|llvmpipe|software|basic render/i.test(r))ok=false;var l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}if(ok)c.add("full")}catch(e){}})(document.documentElement.classList)`;
