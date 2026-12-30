import {cpSync,copyFileSync,mkdirSync,statSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const footModel=process.argv[2] || './models/footyolo_v8x_320.onnx';
const poseModel=process.argv[3] || './models/rtmw-dw-x-l_simcc-cocktail14_270e-256x192_20231122.onnx';
if (!statSync(footModel).size) throw Error('Missing foot model');
if (!statSync(poseModel).size) throw Error('Missing pose model');
mkdirSync('extension',{recursive:true});
cpSync('src','extension',{recursive:true});
for(const file of ['ort.webgpu.bundle.min.mjs','ort-wasm-simd-threaded.jsep.wasm','ort-wasm-simd-threaded.jsep.mjs']){
  copyFileSync('node_modules/onnxruntime-web/dist/'+file,'extension/'+file);
}
copyFileSync(footModel,'extension/foot.onnx');
copyFileSync(poseModel,'extension/pose.onnx');
console.log('Built',JSON.parse(readFileSync('extension/manifest.json')).name, 'with pose + foot models in extension/');
