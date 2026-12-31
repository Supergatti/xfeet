import {cpSync,copyFileSync,existsSync,mkdirSync,statSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));

const args = process.argv.slice(2);
const useFull = args.includes('--full');
const posArgs = args.filter(a => !a.startsWith('--'));

const defaultFoot = (!useFull && existsSync('./models/foot_int8.onnx'))
  ? './models/foot_int8.onnx'
  : './models/footyolo_v8x_320.onnx';
const defaultPose = (!useFull && existsSync('./models/pose_fp16.onnx'))
  ? './models/pose_fp16.onnx'
  : './models/rtmw-dw-x-l_simcc-cocktail14_270e-256x192_20231122.onnx';

const footModel = posArgs[0] || defaultFoot;
const poseModel = posArgs[1] || defaultPose;
if (!statSync(footModel).size) throw Error('Missing foot model: ' + footModel);
if (!statSync(poseModel).size) throw Error('Missing pose model: ' + poseModel);

mkdirSync('extension',{recursive:true});
cpSync('src','extension',{recursive:true});
for(const file of ['ort.webgpu.bundle.min.mjs','ort-wasm-simd-threaded.jsep.wasm','ort-wasm-simd-threaded.jsep.mjs']){
  copyFileSync('node_modules/onnxruntime-web/dist/'+file,'extension/'+file);
}
copyFileSync(footModel,'extension/foot.onnx');
copyFileSync(poseModel,'extension/pose.onnx');
const personModel = './models/yolox.onnx';
if (existsSync(personModel)) copyFileSync(personModel,'extension/person.onnx');
const totalMB = ((statSync('extension/foot.onnx').size + statSync('extension/pose.onnx').size + (existsSync('extension/person.onnx') ? statSync('extension/person.onnx').size : 0)) / 1e6).toFixed(1);
console.log(`Built ${JSON.parse(readFileSync('extension/manifest.json')).name} (${useFull ? 'full FP32' : 'slim FP16+INT8'}, models ${totalMB} MB) in extension/`);
