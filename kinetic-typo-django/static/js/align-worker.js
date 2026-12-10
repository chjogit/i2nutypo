var cm=Object.defineProperty;var fm=(e,t,r)=>t in e?cm(e,t,{enumerable:!0,configurable:!0,writable:!0,value:r}):e[t]=r;var mt=(e=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(e,{get:(t,r)=>(typeof require<"u"?require:t)[r]}):e)(function(e){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+e+'" is not supported')});var gs=(e,t,r)=>fm(e,typeof t!="symbol"?t+"":t,r);var hm=[/^huggingface\.co$/,/(^|\.)hf\.co$/];function mm(e){try{let{protocol:t,hostname:r}=new URL(e);return t==="https:"&&hm.some(i=>i.test(r))}catch{return!1}}function gm(e){return typeof e=="string"?e:e instanceof URL?e.href:e.url}function ym(e){return(t,r)=>mm(gm(t))?e(t,{...r,referrerPolicy:"no-referrer"}):e(t,r)}var ys=Symbol.for("kinetic-typo.model-fetch");function _m(){let e=globalThis;e[ys]||typeof e.fetch!="function"||(e.fetch=ym(e.fetch.bind(e)),e[ys]=!0)}_m();var kn=Object.defineProperty,bm=Object.getOwnPropertyDescriptor,wm=Object.getOwnPropertyNames,$m=Object.prototype.hasOwnProperty,vm=(e=>typeof mt<"u"?mt:typeof Proxy<"u"?new Proxy(e,{get:(t,r)=>(typeof mt<"u"?mt:t)[r]}):e)(function(e){if(typeof mt<"u")return mt.apply(this,arguments);throw Error('Dynamic require of "'+e+'" is not supported')}),P=(e,t)=>()=>(e&&(t=e(e=0)),t),Dt=(e,t)=>{for(var r in t)kn(e,r,{get:t[r],enumerable:!0})},xm=(e,t,r,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of wm(t))!$m.call(e,n)&&n!==r&&kn(e,n,{get:()=>t[n],enumerable:!(i=bm(t,n))||i.enumerable});return e},nr=e=>xm(kn({},"__esModule",{value:!0}),e),Ft,lt,Rt,_s,Ql,Yl=P(()=>{"use strict";Ft=new Map,lt=[],Rt=(e,t,r)=>{if(t&&typeof t.init=="function"&&typeof t.createInferenceSessionHandler=="function"){let i=Ft.get(e);if(i===void 0)Ft.set(e,{backend:t,priority:r});else{if(i.priority>r)return;if(i.priority===r&&i.backend!==t)throw new Error(`cannot register backend "${e}" using priority ${r}`)}if(r>=0){let n=lt.indexOf(e);n!==-1&&lt.splice(n,1);for(let a=0;a<lt.length;a++)if(Ft.get(lt[a]).priority<=r){lt.splice(a,0,e);return}lt.push(e)}return}throw new TypeError("not a valid backend")},_s=async e=>{let t=Ft.get(e);if(!t)return"backend not found.";if(t.initialized)return t.backend;if(t.aborted)return t.error;{let r=!!t.initPromise;try{return r||(t.initPromise=t.backend.init(e)),await t.initPromise,t.initialized=!0,t.backend}catch(i){return r||(t.error=`${i}`,t.aborted=!0),t.error}finally{delete t.initPromise}}},Ql=async e=>{let t=e.executionProviders||[],r=t.map(l=>typeof l=="string"?l:l.name),i=r.length===0?lt:r,n,a=[],s=new Set;for(let l of i){let d=await _s(l);typeof d=="string"?a.push({name:l,err:d}):(n||(n=d),n===d&&s.add(l))}if(!n)throw new Error(`no available backend found. ERR: ${a.map(l=>`[${l.name}] ${l.err}`).join(", ")}`);for(let{name:l,err:d}of a)r.includes(l)&&console.warn(`removing requested execution provider "${l}" from session options because it is not available: ${d}`);let u=t.filter(l=>s.has(typeof l=="string"?l:l.name));return[n,new Proxy(e,{get:(l,d)=>d==="executionProviders"?u:Reflect.get(l,d)})]}}),Tm=P(()=>{"use strict";Yl()}),Jl,Sm=P(()=>{"use strict";Jl="1.22.0-dev.20250409-89f8206ba4"}),di,Be,ed=P(()=>{"use strict";Sm(),di="warning",Be={wasm:{},webgl:{},webgpu:{},versions:{common:Jl},set logLevel(e){if(e!==void 0){if(typeof e!="string"||["verbose","info","warning","error","fatal"].indexOf(e)===-1)throw new Error(`Unsupported logging level: ${e}`);di=e}},get logLevel(){return di}},Object.defineProperty(Be,"logLevel",{enumerable:!0})}),me,km=P(()=>{"use strict";ed(),me=Be}),td,rd,Im=P(()=>{"use strict";td=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);r.width=e.dims[3],r.height=e.dims[2];let i=r.getContext("2d");if(i!=null){let n,a;t?.tensorLayout!==void 0&&t.tensorLayout==="NHWC"?(n=e.dims[2],a=e.dims[3]):(n=e.dims[3],a=e.dims[2]);let s=t?.format!==void 0?t.format:"RGB",u=t?.norm,l,d;u===void 0||u.mean===void 0?l=[255,255,255,255]:typeof u.mean=="number"?l=[u.mean,u.mean,u.mean,u.mean]:(l=[u.mean[0],u.mean[1],u.mean[2],0],u.mean[3]!==void 0&&(l[3]=u.mean[3])),u===void 0||u.bias===void 0?d=[0,0,0,0]:typeof u.bias=="number"?d=[u.bias,u.bias,u.bias,u.bias]:(d=[u.bias[0],u.bias[1],u.bias[2],0],u.bias[3]!==void 0&&(d[3]=u.bias[3]));let f=a*n,c=0,h=f,y=f*2,g=-1;s==="RGBA"?(c=0,h=f,y=f*2,g=f*3):s==="RGB"?(c=0,h=f,y=f*2):s==="RBG"&&(c=0,y=f,h=f*2);for(let w=0;w<a;w++)for(let x=0;x<n;x++){let $=(e.data[c++]-d[0])*l[0],_=(e.data[h++]-d[1])*l[1],T=(e.data[y++]-d[2])*l[2],S=g===-1?255:(e.data[g++]-d[3])*l[3];i.fillStyle="rgba("+$+","+_+","+T+","+S+")",i.fillRect(x,w,1,1)}if("toDataURL"in r)return r.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},rd=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),i;if(r!=null){let n,a,s;t?.tensorLayout!==void 0&&t.tensorLayout==="NHWC"?(n=e.dims[2],a=e.dims[1],s=e.dims[3]):(n=e.dims[3],a=e.dims[2],s=e.dims[1]);let u=t!==void 0&&t.format!==void 0?t.format:"RGB",l=t?.norm,d,f;l===void 0||l.mean===void 0?d=[255,255,255,255]:typeof l.mean=="number"?d=[l.mean,l.mean,l.mean,l.mean]:(d=[l.mean[0],l.mean[1],l.mean[2],255],l.mean[3]!==void 0&&(d[3]=l.mean[3])),l===void 0||l.bias===void 0?f=[0,0,0,0]:typeof l.bias=="number"?f=[l.bias,l.bias,l.bias,l.bias]:(f=[l.bias[0],l.bias[1],l.bias[2],0],l.bias[3]!==void 0&&(f[3]=l.bias[3]));let c=a*n;if(t!==void 0&&(t.format!==void 0&&s===4&&t.format!=="RGBA"||s===3&&t.format!=="RGB"&&t.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let h=4,y=0,g=1,w=2,x=3,$=0,_=c,T=c*2,S=-1;u==="RGBA"?($=0,_=c,T=c*2,S=c*3):u==="RGB"?($=0,_=c,T=c*2):u==="RBG"&&($=0,T=c,_=c*2),i=r.createImageData(n,a);for(let k=0;k<a*n;y+=h,g+=h,w+=h,x+=h,k++)i.data[y]=(e.data[$++]-f[0])*d[0],i.data[g]=(e.data[_++]-f[1])*d[1],i.data[w]=(e.data[T++]-f[2])*d[2],i.data[x]=S===-1?255:(e.data[S++]-f[3])*d[3]}else throw new Error("Can not access image data");return i}}),_r,id,nd,ad,sd,od,Em=P(()=>{"use strict";In(),_r=(e,t)=>{if(e===void 0)throw new Error("Image buffer must be defined");if(t.height===void 0||t.width===void 0)throw new Error("Image height and width must be defined");if(t.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:r,width:i}=t,n=t.norm??{mean:255,bias:0},a,s;typeof n.mean=="number"?a=[n.mean,n.mean,n.mean,n.mean]:a=[n.mean[0],n.mean[1],n.mean[2],n.mean[3]??255],typeof n.bias=="number"?s=[n.bias,n.bias,n.bias,n.bias]:s=[n.bias[0],n.bias[1],n.bias[2],n.bias[3]??0];let u=t.format!==void 0?t.format:"RGBA",l=t.tensorFormat!==void 0&&t.tensorFormat!==void 0?t.tensorFormat:"RGB",d=r*i,f=l==="RGBA"?new Float32Array(d*4):new Float32Array(d*3),c=4,h=0,y=1,g=2,w=3,x=0,$=d,_=d*2,T=-1;u==="RGB"&&(c=3,h=0,y=1,g=2,w=-1),l==="RGBA"?T=d*3:l==="RBG"?(x=0,_=d,$=d*2):l==="BGR"&&(_=0,$=d,x=d*2);for(let S=0;S<d;S++,h+=c,g+=c,y+=c,w+=c)f[x++]=(e[h]+s[0])/a[0],f[$++]=(e[y]+s[1])/a[1],f[_++]=(e[g]+s[2])/a[2],T!==-1&&w!==-1&&(f[T++]=(e[w]+s[3])/a[3]);return l==="RGBA"?new Ae("float32",f,[1,4,r,i]):new Ae("float32",f,[1,3,r,i])},id=async(e,t)=>{let r=typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement,i=typeof ImageData<"u"&&e instanceof ImageData,n=typeof ImageBitmap<"u"&&e instanceof ImageBitmap,a=typeof e=="string",s,u=t??{},l=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},d=f=>typeof HTMLCanvasElement<"u"&&f instanceof HTMLCanvasElement||f instanceof OffscreenCanvas?f.getContext("2d"):null;if(r){let f=l();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;if(t!==void 0&&t.resizedHeight!==void 0&&t.resizedWidth!==void 0&&(h=t.resizedHeight,y=t.resizedWidth),t!==void 0){if(u=t,t.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");u.tensorFormat="RGBA",u.height=h,u.width=y}else u.tensorFormat="RGBA",u.height=h,u.width=y;c.drawImage(e,0,0),s=c.getImageData(0,0,y,h).data}else throw new Error("Can not access image data")}else if(i){let f,c;if(t!==void 0&&t.resizedWidth!==void 0&&t.resizedHeight!==void 0?(f=t.resizedHeight,c=t.resizedWidth):(f=e.height,c=e.width),t!==void 0&&(u=t),u.format="RGBA",u.height=f,u.width=c,t!==void 0){let h=l();h.width=c,h.height=f;let y=d(h);if(y!=null)y.putImageData(e,0,0),s=y.getImageData(0,0,c,f).data;else throw new Error("Can not access image data")}else s=e.data}else if(n){if(t===void 0)throw new Error("Please provide image config with format for Imagebitmap");let f=l();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;return c.drawImage(e,0,0,y,h),s=c.getImageData(0,0,y,h).data,u.height=h,u.width=y,_r(s,u)}else throw new Error("Can not access image data")}else{if(a)return new Promise((f,c)=>{let h=l(),y=d(h);if(!e||!y)return c();let g=new Image;g.crossOrigin="Anonymous",g.src=e,g.onload=()=>{h.width=g.width,h.height=g.height,y.drawImage(g,0,0,h.width,h.height);let w=y.getImageData(0,0,h.width,h.height);u.height=h.height,u.width=h.width,f(_r(w.data,u))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(s!==void 0)return _r(s,u);throw new Error("Input data provided is not supported - aborted tensor creation")},nd=(e,t)=>{let{width:r,height:i,download:n,dispose:a}=t,s=[1,i,r,4];return new Ae({location:"texture",type:"float32",texture:e,dims:s,download:n,dispose:a})},ad=(e,t)=>{let{dataType:r,dims:i,download:n,dispose:a}=t;return new Ae({location:"gpu-buffer",type:r??"float32",gpuBuffer:e,dims:i,download:n,dispose:a})},sd=(e,t)=>{let{dataType:r,dims:i,download:n,dispose:a}=t;return new Ae({location:"ml-tensor",type:r??"float32",mlTensor:e,dims:i,download:n,dispose:a})},od=(e,t,r)=>new Ae({location:"cpu-pinned",type:e,data:t,dims:r??[t.length]})}),wt,Jt,pi,ud,Cm=P(()=>{"use strict";wt=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array],["int4",Uint8Array],["uint4",Uint8Array]]),Jt=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),pi=!1,ud=()=>{if(!pi){pi=!0;let e=typeof BigInt64Array<"u"&&BigInt64Array.from,t=typeof BigUint64Array<"u"&&BigUint64Array.from,r=globalThis.Float16Array,i=typeof r<"u"&&r.from;e&&(wt.set("int64",BigInt64Array),Jt.set(BigInt64Array,"int64")),t&&(wt.set("uint64",BigUint64Array),Jt.set(BigUint64Array,"uint64")),i?(wt.set("float16",r),Jt.set(r,"float16")):wt.set("float16",Uint16Array)}}}),ld,dd,zm=P(()=>{"use strict";In(),ld=e=>{let t=1;for(let r=0;r<e.length;r++){let i=e[r];if(typeof i!="number"||!Number.isSafeInteger(i))throw new TypeError(`dims[${r}] must be an integer, got: ${i}`);if(i<0)throw new RangeError(`dims[${r}] must be a non-negative integer, got: ${i}`);t*=i}return t},dd=(e,t)=>{switch(e.location){case"cpu":return new Ae(e.type,e.data,t);case"cpu-pinned":return new Ae({location:"cpu-pinned",data:e.data,type:e.type,dims:t});case"texture":return new Ae({location:"texture",texture:e.texture,type:e.type,dims:t});case"gpu-buffer":return new Ae({location:"gpu-buffer",gpuBuffer:e.gpuBuffer,type:e.type,dims:t});case"ml-tensor":return new Ae({location:"ml-tensor",mlTensor:e.mlTensor,type:e.type,dims:t});default:throw new Error(`tensorReshape: tensor location ${e.location} is not supported`)}}}),Ae,In=P(()=>{"use strict";Im(),Em(),Cm(),zm(),Ae=class{constructor(e,t,r){ud();let i,n;if(typeof e=="object"&&"location"in e)switch(this.dataLocation=e.location,i=e.type,n=e.dims,e.location){case"cpu-pinned":{let s=wt.get(i);if(!s)throw new TypeError(`unsupported type "${i}" to create tensor from pinned buffer`);if(!(e.data instanceof s))throw new TypeError(`buffer should be of type ${s.name}`);this.cpuData=e.data;break}case"texture":{if(i!=="float32")throw new TypeError(`unsupported type "${i}" to create tensor from texture`);this.gpuTextureData=e.texture,this.downloader=e.download,this.disposer=e.dispose;break}case"gpu-buffer":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from gpu buffer`);this.gpuBufferData=e.gpuBuffer,this.downloader=e.download,this.disposer=e.dispose;break}case"ml-tensor":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint64"&&i!=="int8"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from MLTensor`);this.mlTensorData=e.mlTensor,this.downloader=e.download,this.disposer=e.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let s,u;if(typeof e=="string")if(i=e,u=r,e==="string"){if(!Array.isArray(t))throw new TypeError("A string tensor's data must be a string array.");s=t}else{let l=wt.get(e);if(l===void 0)throw new TypeError(`Unsupported tensor type: ${e}.`);if(Array.isArray(t)){if(e==="float16"&&l===Uint16Array||e==="uint4"||e==="int4")throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${l.name} as data.`);e==="uint64"||e==="int64"?s=l.from(t,BigInt):s=l.from(t)}else if(t instanceof l)s=t;else if(t instanceof Uint8ClampedArray)if(e==="uint8")s=Uint8Array.from(t);else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");else if(e==="float16"&&t instanceof Uint16Array&&l!==Uint16Array)s=new globalThis.Float16Array(t.buffer,t.byteOffset,t.length);else throw new TypeError(`A ${i} tensor's data must be type of ${l}`)}else if(u=t,Array.isArray(e)){if(e.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let l=typeof e[0];if(l==="string")i="string",s=e;else if(l==="boolean")i="bool",s=Uint8Array.from(e);else throw new TypeError(`Invalid element type of data array: ${l}.`)}else if(e instanceof Uint8ClampedArray)i="uint8",s=Uint8Array.from(e);else{let l=Jt.get(e.constructor);if(l===void 0)throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);i=l,s=e}if(u===void 0)u=[s.length];else if(!Array.isArray(u))throw new TypeError("A tensor's dims must be a number array");n=u,this.cpuData=s,this.dataLocation="cpu"}let a=ld(n);if(this.cpuData&&a!==this.cpuData.length&&!((i==="uint4"||i==="int4")&&Math.ceil(a/2)===this.cpuData.length))throw new Error(`Tensor's size(${a}) does not match data length(${this.cpuData.length}).`);this.type=i,this.dims=n,this.size=a}static async fromImage(e,t){return id(e,t)}static fromTexture(e,t){return nd(e,t)}static fromGpuBuffer(e,t){return ad(e,t)}static fromMLTensor(e,t){return sd(e,t)}static fromPinnedBuffer(e,t,r){return od(e,t,r)}toDataURL(e){return td(this,e)}toImageData(e){return rd(this,e)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}get mlTensor(){if(this.ensureValid(),!this.mlTensorData)throw new Error("The data is not stored as a WebNN MLTensor.");return this.mlTensorData}async getData(e){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":case"ml-tensor":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let t=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=t,e&&this.disposer&&(this.disposer(),this.disposer=void 0),t}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.mlTensorData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(e){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return dd(this,e)}}}),Ne,pd=P(()=>{"use strict";In(),Ne=Ae}),Mr,ci,Qe,je,cd=P(()=>{"use strict";ed(),Mr=(e,t)=>{(typeof Be.trace>"u"?!Be.wasm.trace:!Be.trace)||console.timeStamp(`${e}::ORT::${t}`)},ci=(e,t)=>{let r=new Error().stack?.split(/\r\n|\r|\n/g)||[],i=!1;for(let n=0;n<r.length;n++){if(i&&!r[n].includes("TRACE_FUNC")){let a=`FUNC_${e}::${r[n].trim().split(" ")[1]}`;t&&(a+=`::${t}`),Mr("CPU",a);return}r[n].includes("TRACE_FUNC")&&(i=!0)}},Qe=e=>{(typeof Be.trace>"u"?!Be.wasm.trace:!Be.trace)||ci("BEGIN",e)},je=e=>{(typeof Be.trace>"u"?!Be.wasm.trace:!Be.trace)||ci("END",e)}}),fd,Am=P(()=>{"use strict";Yl(),pd(),cd(),fd=class hd{constructor(t){this.handler=t}async run(t,r,i){Qe();let n={},a={};if(typeof t!="object"||t===null||t instanceof Ne||Array.isArray(t))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let s=!0;if(typeof r=="object"){if(r===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(r instanceof Ne)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(r)){if(r.length===0)throw new TypeError("'fetches' cannot be an empty array.");s=!1;for(let d of r){if(typeof d!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(d)===-1)throw new RangeError(`'fetches' contains invalid output name: ${d}.`);n[d]=null}if(typeof i=="object"&&i!==null)a=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else{let d=!1,f=Object.getOwnPropertyNames(r);for(let c of this.outputNames)if(f.indexOf(c)!==-1){let h=r[c];(h===null||h instanceof Ne)&&(d=!0,s=!1,n[c]=h)}if(d){if(typeof i=="object"&&i!==null)a=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else a=r}}else if(typeof r<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let d of this.inputNames)if(typeof t[d]>"u")throw new Error(`input '${d}' is missing in 'feeds'.`);if(s)for(let d of this.outputNames)n[d]=null;let u=await this.handler.run(t,n,a),l={};for(let d in u)if(Object.hasOwnProperty.call(u,d)){let f=u[d];f instanceof Ne?l[d]=f:l[d]=new Ne(f.type,f.data,f.dims)}return je(),l}async release(){return this.handler.dispose()}static async create(t,r,i,n){Qe();let a,s={};if(typeof t=="string"){if(a=t,typeof r=="object"&&r!==null)s=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof Uint8Array){if(a=t,typeof r=="object"&&r!==null)s=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&t instanceof SharedArrayBuffer){let f=t,c=0,h=t.byteLength;if(typeof r=="object"&&r!==null)s=r;else if(typeof r=="number"){if(c=r,!Number.isSafeInteger(c))throw new RangeError("'byteOffset' must be an integer.");if(c<0||c>=f.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${f.byteLength}).`);if(h=t.byteLength-c,typeof i=="number"){if(h=i,!Number.isSafeInteger(h))throw new RangeError("'byteLength' must be an integer.");if(h<=0||c+h>f.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${f.byteLength-c}].`);if(typeof n=="object"&&n!==null)s=n;else if(typeof n<"u")throw new TypeError("'options' must be an object.")}else if(typeof i<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof r<"u")throw new TypeError("'options' must be an object.");a=new Uint8Array(f,c,h)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[u,l]=await Ql(s),d=await u.createInferenceSessionHandler(a,l);return je(),new hd(d)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}get inputMetadata(){return this.handler.inputMetadata}get outputMetadata(){return this.handler.outputMetadata}}}),qr,Om=P(()=>{"use strict";Am(),qr=fd}),Rm=P(()=>{"use strict"}),Mm=P(()=>{"use strict"}),Bm=P(()=>{"use strict"}),Nm=P(()=>{"use strict"}),Dm={};Dt(Dm,{InferenceSession:()=>qr,TRACE:()=>Mr,TRACE_FUNC_BEGIN:()=>Qe,TRACE_FUNC_END:()=>je,Tensor:()=>Ne,env:()=>me,registerBackend:()=>Rt});var Ve=P(()=>{"use strict";Tm(),km(),Om(),pd(),Rm(),Mm(),cd(),Bm(),Nm()}),En=P(()=>{"use strict"}),md={};Dt(md,{default:()=>gd});var fi,hi,gd,Pm=P(()=>{"use strict";vf(),St(),Cn(),fi="ort-wasm-proxy-worker",hi=globalThis.self?.name===fi,hi&&(self.onmessage=e=>{let{type:t,in:r}=e.data;try{switch(t){case"init-wasm":zn(r.wasm).then(()=>{Kn(r).then(()=>{postMessage({type:t})},i=>{postMessage({type:t,err:i})})},i=>{postMessage({type:t,err:i})});break;case"init-ep":{let{epName:i,env:n}=r;Xn(n,i).then(()=>{postMessage({type:t})},a=>{postMessage({type:t,err:a})});break}case"copy-from":{let{buffer:i}=r,n=Wr(i);postMessage({type:t,out:n});break}case"create":{let{model:i,options:n}=r;Zn(i,n).then(a=>{postMessage({type:t,out:a})},a=>{postMessage({type:t,err:a})});break}case"release":Qn(r),postMessage({type:t});break;case"run":{let{sessionId:i,inputIndices:n,inputs:a,outputIndices:s,options:u}=r;Yn(i,n,a,s,new Array(s.length).fill(null),u).then(l=>{l.some(d=>d[3]!=="cpu")?postMessage({type:t,err:"Proxy does not support non-cpu tensor location."}):postMessage({type:t,out:l},ea([...a,...l]))},l=>{postMessage({type:t,err:l})});break}case"end-profiling":Jn(r),postMessage({type:t});break;default:}}catch(i){postMessage({type:t,err:i})}}),gd=hi?null:e=>new Worker(e??ze,{type:"module",name:fi})}),yd={};Dt(yd,{default:()=>_d});var mi,gi,_d,bs,Lm=P(()=>{"use strict";gi=(mi=import.meta.url,async function(e={}){var t,r,i=e,n=new Promise((o,p)=>{t=o,r=p}),a=typeof window=="object",s=typeof WorkerGlobalScope<"u",u=s&&self.name?.startsWith("em-pthread");i.mountExternalData=(o,p)=>{o.startsWith("./")&&(o=o.substring(2)),(i.Eb||(i.Eb=new Map)).set(o,p)},i.unmountExternalData=()=>{delete i.Eb};var l=globalThis.SharedArrayBuffer??new WebAssembly.Memory({initial:0,maximum:0,pc:!0}).buffer.constructor;let d=o=>async(...p)=>{try{if(i.Fb)throw Error("Session already started");let m=i.Fb={dc:p[0],errors:[]},b=await o(...p);if(i.Fb!==m)throw Error("Session mismatch");i.Jb?.flush();let v=m.errors;if(0<v.length){let I=await Promise.all(v);if(I=I.filter(R=>R),0<I.length)throw Error(I.join(`
`))}return b}finally{i.Fb=null}};i.jsepInit=(o,p)=>{if(o==="webgpu"){[i.Jb,i.Ub,i.Yb,i.Kb,i.Xb,i.jb,i.Zb,i.ac,i.Vb,i.Wb,i.$b]=p;let m=i.Jb;i.jsepRegisterBuffer=(b,v,I,R)=>m.registerBuffer(b,v,I,R),i.jsepGetBuffer=b=>m.getBuffer(b),i.jsepCreateDownloader=(b,v,I)=>m.createDownloader(b,v,I),i.jsepOnCreateSession=b=>{m.onCreateSession(b)},i.jsepOnReleaseSession=b=>{m.onReleaseSession(b)},i.jsepOnRunStart=b=>m.onRunStart(b),i.bc=(b,v)=>{m.upload(b,v)}}else if(o==="webnn"){let m=p[0];[i.nc,i.Nb,i.webnnEnsureTensor,i.Ob,i.webnnDownloadTensor]=p.slice(1),i.webnnReleaseTensorId=i.Nb,i.webnnUploadTensor=i.Ob,i.webnnOnRunStart=b=>m.onRunStart(b),i.webnnOnRunEnd=m.onRunEnd.bind(m),i.webnnRegisterMLContext=(b,v)=>{m.registerMLContext(b,v)},i.webnnOnReleaseSession=b=>{m.onReleaseSession(b)},i.webnnCreateMLTensorDownloader=(b,v)=>m.createMLTensorDownloader(b,v),i.webnnRegisterMLTensor=(b,v,I,R)=>m.registerMLTensor(b,v,I,R),i.webnnCreateMLContext=b=>m.createMLContext(b),i.webnnRegisterMLConstant=(b,v,I,R,D,U)=>m.registerMLConstant(b,v,I,R,D,i.Eb,U),i.webnnRegisterGraphInput=m.registerGraphInput.bind(m),i.webnnIsGraphInput=m.isGraphInput.bind(m),i.webnnCreateTemporaryTensor=m.createTemporaryTensor.bind(m),i.webnnIsInt64Supported=m.isInt64Supported.bind(m)}};let f=()=>{let o=(p,m,b)=>(...v)=>{let I=Ke,R=m?.();v=p(...v);let D=m?.();return R!==D&&(p=D,b(R),m=b=null),Ke!=I?new Promise((U,H)=>{ri={resolve:U,reject:H}}):v};(()=>{for(let p of["_OrtAppendExecutionProvider","_OrtCreateSession","_OrtRun","_OrtRunWithBinding","_OrtBindInput"])i[p]=o(i[p],()=>i[p],m=>i[p]=m)})(),d!==void 0&&(i._OrtRun=d(i._OrtRun),i._OrtRunWithBinding=d(i._OrtRunWithBinding)),f=void 0};i.asyncInit=()=>{f?.()};var c,h,y=Object.assign({},i),g=(o,p)=>{throw p},w="";(a||s)&&(s?w=self.location.href:typeof document<"u"&&document.currentScript&&(w=document.currentScript.src),mi&&(w=mi),w=w.startsWith("blob:")?"":w.slice(0,w.replace(/[?#].*/,"").lastIndexOf("/")+1),s&&(h=o=>{var p=new XMLHttpRequest;return p.open("GET",o,!1),p.responseType="arraybuffer",p.send(null),new Uint8Array(p.response)}),c=async o=>{if(Q(o))return new Promise((m,b)=>{var v=new XMLHttpRequest;v.open("GET",o,!0),v.responseType="arraybuffer",v.onload=()=>{v.status==200||v.status==0&&v.response?m(v.response):b(v.status)},v.onerror=b,v.send(null)});var p=await fetch(o,{credentials:"same-origin"});if(p.ok)return p.arrayBuffer();throw Error(p.status+" : "+p.url)});var x=console.log.bind(console),$=console.error.bind(console),_=x,T=$;Object.assign(i,y),y=null;var S,k,E,C,O,N,F,X,G,L,ee,oe,q,Y=i.wasmBinary,re=!1,Q=o=>o.startsWith("file://");function fe(){return S.buffer!=C.buffer&&Ee(),C}function B(){return S.buffer!=C.buffer&&Ee(),O}function W(){return S.buffer!=C.buffer&&Ee(),N}function te(){return S.buffer!=C.buffer&&Ee(),F}function A(){return S.buffer!=C.buffer&&Ee(),X}function ne(){return S.buffer!=C.buffer&&Ee(),G}function De(){return S.buffer!=C.buffer&&Ee(),L}function be(){return S.buffer!=C.buffer&&Ee(),q}if(u){let o=function(p){try{var m=p.data,b=m.Bb;if(b==="load"){let v=[];self.onmessage=I=>v.push(I),self.startWorker=()=>{postMessage({Bb:"loaded"});for(let I of v)o(I);self.onmessage=o};for(let I of m.Rb)i[I]&&!i[I].proxy||(i[I]=(...R)=>{postMessage({Bb:"callHandler",Qb:I,args:R})},I=="print"&&(_=i[I]),I=="printErr"&&(T=i[I]));S=m.kc,Ee(),He(m.lc)}else if(b==="run"){Gf(m.Ab),si(m.Ab,0,0,1,0,0),da(),ei(m.Ab),Pt||(ns(),Pt=!0);try{Kf(m.fc,m.Hb)}catch(v){if(v!="unwind")throw v}}else m.target!=="setimmediate"&&(b==="checkMailbox"?Pt&&or():b&&(T(`worker: received unknown command ${b}`),T(m)))}catch(v){throw as(),v}};var ve=o,He,Pt=!1;T=function(...p){p=p.join(" "),console.error(p)},self.alert=function(...p){postMessage({Bb:"alert",text:p.join(" "),ic:mr()})},self.onunhandledrejection=p=>{throw p.reason||p},self.onmessage=o}function Ee(){var o=S.buffer;i.HEAP8=C=new Int8Array(o),i.HEAP16=N=new Int16Array(o),i.HEAPU8=O=new Uint8Array(o),i.HEAPU16=F=new Uint16Array(o),i.HEAP32=X=new Int32Array(o),i.HEAPU32=G=new Uint32Array(o),i.HEAPF32=L=new Float32Array(o),i.HEAPF64=q=new Float64Array(o),i.HEAP64=ee=new BigInt64Array(o),i.HEAPU64=oe=new BigUint64Array(o)}function ra(){u?startWorker(i):Z.Ca()}u||(S=new WebAssembly.Memory({initial:256,maximum:65536,shared:!0}),Ee());var sr,Lt=0,Ut=null;function ia(){if(--Lt==0&&Ut){var o=Ut;Ut=null,o()}}function it(o){throw T(o="Aborted("+o+")"),re=!0,o=new WebAssembly.RuntimeError(o+". Build with -sASSERTIONS for more info."),r(o),o}function na(){return{a:{L:Hf,Aa:Vf,b:Zf,$:ha,A:ya,pa:_a,X:wa,Z:$a,qa:va,na:xa,ga:Ta,ma:Sa,J:ka,Y:Ia,V:Ea,oa:Ca,W:za,va:Qf,E:Jf,Q:eh,O:rh,D:nh,u:ah,r:sh,P:oh,z:hh,R:mh,ja:gh,T:yh,aa:_h,M:bh,F:wh,ia:ei,sa:$h,t:vh,Ba:xh,w:kh,o:Ih,l:Ch,c:Qr,n:zh,j:Rh,v:Mh,p:Bh,f:Nh,s:Dh,m:Ph,e:Lh,k:Uh,i:Wh,g:qh,d:Fh,da:jh,ea:Vh,fa:Hh,ba:ja,ca:Va,N:Ha,xa:Kh,ua:Qh,h:Yh,C:Jh,G:em,ta:Xh,x:tm,ra:rm,U:im,q:Gh,y:nm,K:am,S:sm,za:om,ya:um,ka:Za,la:Qa,_:Gr,B:Ya,I:Ja,ha:es,H:ts,a:S,wa:Hr}}}var Fr={829644:(o,p,m,b,v)=>{if(i===void 0||!i.Eb)return 1;if((o=$e(Number(o>>>0))).startsWith("./")&&(o=o.substring(2)),!(o=i.Eb.get(o)))return 2;if(p=Number(p>>>0),m=Number(m>>>0),b=Number(b>>>0),p+m>o.byteLength)return 3;try{let I=o.subarray(p,p+m);switch(v){case 0:B().set(I,b>>>0);break;case 1:i.mc?i.mc(b,I):i.bc(b,I);break;default:return 4}return 0}catch{return 4}},830468:(o,p,m)=>{i.Ob(o,B().subarray(p>>>0,p+m>>>0))},830532:()=>i.nc(),830574:o=>{i.Nb(o)},830611:()=>{i.Vb()},830642:()=>{i.Wb()},830671:()=>{i.$b()},830696:o=>i.Ub(o),830729:o=>i.Yb(o),830761:(o,p,m)=>{i.Kb(Number(o),Number(p),Number(m),!0)},830824:(o,p,m)=>{i.Kb(Number(o),Number(p),Number(m))},830881:()=>typeof wasmOffsetConverter<"u",830938:o=>{i.jb("Abs",o,void 0)},830989:o=>{i.jb("Neg",o,void 0)},831040:o=>{i.jb("Floor",o,void 0)},831093:o=>{i.jb("Ceil",o,void 0)},831145:o=>{i.jb("Reciprocal",o,void 0)},831203:o=>{i.jb("Sqrt",o,void 0)},831255:o=>{i.jb("Exp",o,void 0)},831306:o=>{i.jb("Erf",o,void 0)},831357:o=>{i.jb("Sigmoid",o,void 0)},831412:(o,p,m)=>{i.jb("HardSigmoid",o,{alpha:p,beta:m})},831491:o=>{i.jb("Log",o,void 0)},831542:o=>{i.jb("Sin",o,void 0)},831593:o=>{i.jb("Cos",o,void 0)},831644:o=>{i.jb("Tan",o,void 0)},831695:o=>{i.jb("Asin",o,void 0)},831747:o=>{i.jb("Acos",o,void 0)},831799:o=>{i.jb("Atan",o,void 0)},831851:o=>{i.jb("Sinh",o,void 0)},831903:o=>{i.jb("Cosh",o,void 0)},831955:o=>{i.jb("Asinh",o,void 0)},832008:o=>{i.jb("Acosh",o,void 0)},832061:o=>{i.jb("Atanh",o,void 0)},832114:o=>{i.jb("Tanh",o,void 0)},832166:o=>{i.jb("Not",o,void 0)},832217:(o,p,m)=>{i.jb("Clip",o,{min:p,max:m})},832286:o=>{i.jb("Clip",o,void 0)},832338:(o,p)=>{i.jb("Elu",o,{alpha:p})},832396:o=>{i.jb("Gelu",o,void 0)},832448:o=>{i.jb("Relu",o,void 0)},832500:(o,p)=>{i.jb("LeakyRelu",o,{alpha:p})},832564:(o,p)=>{i.jb("ThresholdedRelu",o,{alpha:p})},832634:(o,p)=>{i.jb("Cast",o,{to:p})},832692:o=>{i.jb("Add",o,void 0)},832743:o=>{i.jb("Sub",o,void 0)},832794:o=>{i.jb("Mul",o,void 0)},832845:o=>{i.jb("Div",o,void 0)},832896:o=>{i.jb("Pow",o,void 0)},832947:o=>{i.jb("Equal",o,void 0)},833e3:o=>{i.jb("Greater",o,void 0)},833055:o=>{i.jb("GreaterOrEqual",o,void 0)},833117:o=>{i.jb("Less",o,void 0)},833169:o=>{i.jb("LessOrEqual",o,void 0)},833228:(o,p,m,b,v)=>{i.jb("ReduceMean",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},833403:(o,p,m,b,v)=>{i.jb("ReduceMax",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},833577:(o,p,m,b,v)=>{i.jb("ReduceMin",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},833751:(o,p,m,b,v)=>{i.jb("ReduceProd",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},833926:(o,p,m,b,v)=>{i.jb("ReduceSum",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834100:(o,p,m,b,v)=>{i.jb("ReduceL1",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834273:(o,p,m,b,v)=>{i.jb("ReduceL2",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834446:(o,p,m,b,v)=>{i.jb("ReduceLogSum",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834623:(o,p,m,b,v)=>{i.jb("ReduceSumSquare",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834803:(o,p,m,b,v)=>{i.jb("ReduceLogSumExp",o,{keepDims:!!p,noopWithEmptyAxes:!!m,axes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},834983:o=>{i.jb("Where",o,void 0)},835036:(o,p,m)=>{i.jb("Transpose",o,{perm:p?Array.from(A().subarray(Number(p)>>>0,Number(m)>>>0)):[]})},835160:(o,p,m,b)=>{i.jb("DepthToSpace",o,{blocksize:p,mode:$e(m),format:b?"NHWC":"NCHW"})},835293:(o,p,m,b)=>{i.jb("DepthToSpace",o,{blocksize:p,mode:$e(m),format:b?"NHWC":"NCHW"})},835426:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se,zt)=>{i.jb("ConvTranspose",o,{format:U?"NHWC":"NCHW",autoPad:p,dilations:[m],group:b,kernelShape:[v],pads:[I,R],strides:[D],wIsConst:()=>!!fe()[H>>>0],outputPadding:se?Array.from(A().subarray(Number(se)>>>0,Number(le)>>>0)):[],outputShape:he?Array.from(A().subarray(Number(he)>>>0,Number(Se)>>>0)):[],activation:$e(zt)})},835859:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("ConvTranspose",o,{format:D?"NHWC":"NCHW",autoPad:p,dilations:Array.from(A().subarray(Number(m)>>>0,2+(Number(m)>>>0)>>>0)),group:b,kernelShape:Array.from(A().subarray(Number(v)>>>0,2+(Number(v)>>>0)>>>0)),pads:Array.from(A().subarray(Number(I)>>>0,4+(Number(I)>>>0)>>>0)),strides:Array.from(A().subarray(Number(R)>>>0,2+(Number(R)>>>0)>>>0)),wIsConst:()=>!!fe()[U>>>0],outputPadding:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],outputShape:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[],activation:$e(Se)})},836520:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se,zt)=>{i.jb("ConvTranspose",o,{format:U?"NHWC":"NCHW",autoPad:p,dilations:[m],group:b,kernelShape:[v],pads:[I,R],strides:[D],wIsConst:()=>!!fe()[H>>>0],outputPadding:se?Array.from(A().subarray(Number(se)>>>0,Number(le)>>>0)):[],outputShape:he?Array.from(A().subarray(Number(he)>>>0,Number(Se)>>>0)):[],activation:$e(zt)})},836953:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("ConvTranspose",o,{format:D?"NHWC":"NCHW",autoPad:p,dilations:Array.from(A().subarray(Number(m)>>>0,2+(Number(m)>>>0)>>>0)),group:b,kernelShape:Array.from(A().subarray(Number(v)>>>0,2+(Number(v)>>>0)>>>0)),pads:Array.from(A().subarray(Number(I)>>>0,4+(Number(I)>>>0)>>>0)),strides:Array.from(A().subarray(Number(R)>>>0,2+(Number(R)>>>0)>>>0)),wIsConst:()=>!!fe()[U>>>0],outputPadding:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],outputShape:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[],activation:$e(Se)})},837614:(o,p)=>{i.jb("GlobalAveragePool",o,{format:p?"NHWC":"NCHW"})},837705:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("AveragePool",o,{format:Se?"NHWC":"NCHW",auto_pad:p,ceil_mode:m,count_include_pad:b,storage_order:v,dilations:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[],kernel_shape:D?Array.from(A().subarray(Number(D)>>>0,Number(U)>>>0)):[],pads:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],strides:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[]})},838184:(o,p)=>{i.jb("GlobalAveragePool",o,{format:p?"NHWC":"NCHW"})},838275:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("AveragePool",o,{format:Se?"NHWC":"NCHW",auto_pad:p,ceil_mode:m,count_include_pad:b,storage_order:v,dilations:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[],kernel_shape:D?Array.from(A().subarray(Number(D)>>>0,Number(U)>>>0)):[],pads:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],strides:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[]})},838754:(o,p)=>{i.jb("GlobalMaxPool",o,{format:p?"NHWC":"NCHW"})},838841:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("MaxPool",o,{format:Se?"NHWC":"NCHW",auto_pad:p,ceil_mode:m,count_include_pad:b,storage_order:v,dilations:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[],kernel_shape:D?Array.from(A().subarray(Number(D)>>>0,Number(U)>>>0)):[],pads:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],strides:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[]})},839316:(o,p)=>{i.jb("GlobalMaxPool",o,{format:p?"NHWC":"NCHW"})},839403:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se)=>{i.jb("MaxPool",o,{format:Se?"NHWC":"NCHW",auto_pad:p,ceil_mode:m,count_include_pad:b,storage_order:v,dilations:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[],kernel_shape:D?Array.from(A().subarray(Number(D)>>>0,Number(U)>>>0)):[],pads:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],strides:le?Array.from(A().subarray(Number(le)>>>0,Number(he)>>>0)):[]})},839878:(o,p,m,b,v)=>{i.jb("Gemm",o,{alpha:p,beta:m,transA:b,transB:v})},839982:o=>{i.jb("MatMul",o,void 0)},840036:(o,p,m,b)=>{i.jb("ArgMax",o,{keepDims:!!p,selectLastIndex:!!m,axis:b})},840144:(o,p,m,b)=>{i.jb("ArgMin",o,{keepDims:!!p,selectLastIndex:!!m,axis:b})},840252:(o,p)=>{i.jb("Softmax",o,{axis:p})},840315:(o,p)=>{i.jb("Concat",o,{axis:p})},840375:(o,p,m,b,v)=>{i.jb("Split",o,{axis:p,numOutputs:m,splitSizes:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},840531:o=>{i.jb("Expand",o,void 0)},840585:(o,p)=>{i.jb("Gather",o,{axis:Number(p)})},840656:(o,p)=>{i.jb("GatherElements",o,{axis:Number(p)})},840735:(o,p)=>{i.jb("GatherND",o,{batch_dims:Number(p)})},840814:(o,p,m,b,v,I,R,D,U,H,se)=>{i.jb("Resize",o,{antialias:p,axes:m?Array.from(A().subarray(Number(m)>>>0,Number(b)>>>0)):[],coordinateTransformMode:$e(v),cubicCoeffA:I,excludeOutside:R,extrapolationValue:D,keepAspectRatioPolicy:$e(U),mode:$e(H),nearestMode:$e(se)})},841176:(o,p,m,b,v,I,R)=>{i.jb("Slice",o,{starts:p?Array.from(A().subarray(Number(p)>>>0,Number(m)>>>0)):[],ends:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[],axes:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[]})},841440:o=>{i.jb("Tile",o,void 0)},841492:(o,p,m)=>{i.jb("InstanceNormalization",o,{epsilon:p,format:m?"NHWC":"NCHW"})},841606:(o,p,m)=>{i.jb("InstanceNormalization",o,{epsilon:p,format:m?"NHWC":"NCHW"})},841720:o=>{i.jb("Range",o,void 0)},841773:(o,p)=>{i.jb("Einsum",o,{equation:$e(p)})},841854:(o,p,m,b,v)=>{i.jb("Pad",o,{mode:p,value:m,pads:b?Array.from(A().subarray(Number(b)>>>0,Number(v)>>>0)):[]})},841997:(o,p,m,b,v,I)=>{i.jb("BatchNormalization",o,{epsilon:p,momentum:m,spatial:!!v,trainingMode:!!b,format:I?"NHWC":"NCHW"})},842166:(o,p,m,b,v,I)=>{i.jb("BatchNormalization",o,{epsilon:p,momentum:m,spatial:!!v,trainingMode:!!b,format:I?"NHWC":"NCHW"})},842335:(o,p,m)=>{i.jb("CumSum",o,{exclusive:Number(p),reverse:Number(m)})},842432:(o,p,m)=>{i.jb("DequantizeLinear",o,{axis:p,blockSize:m})},842522:(o,p,m,b,v)=>{i.jb("GridSample",o,{align_corners:p,mode:$e(m),padding_mode:$e(b),format:v?"NHWC":"NCHW"})},842692:(o,p,m,b,v)=>{i.jb("GridSample",o,{align_corners:p,mode:$e(m),padding_mode:$e(b),format:v?"NHWC":"NCHW"})},842862:(o,p)=>{i.jb("ScatterND",o,{reduction:$e(p)})},842947:(o,p,m,b,v,I,R,D,U)=>{i.jb("Attention",o,{numHeads:p,isUnidirectional:m,maskFilterValue:b,scale:v,doRotary:I,qkvHiddenSizes:R?Array.from(A().subarray(Number(D)>>>0,Number(D)+R>>>0)):[],pastPresentShareBuffer:!!U})},843219:o=>{i.jb("BiasAdd",o,void 0)},843274:o=>{i.jb("BiasSplitGelu",o,void 0)},843335:o=>{i.jb("FastGelu",o,void 0)},843391:(o,p,m,b,v,I,R,D,U,H,se,le,he,Se,zt,pm)=>{i.jb("Conv",o,{format:le?"NHWC":"NCHW",auto_pad:p,dilations:m?Array.from(A().subarray(Number(m)>>>0,Number(b)>>>0)):[],group:v,kernel_shape:I?Array.from(A().subarray(Number(I)>>>0,Number(R)>>>0)):[],pads:D?Array.from(A().subarray(Number(D)>>>0,Number(U)>>>0)):[],strides:H?Array.from(A().subarray(Number(H)>>>0,Number(se)>>>0)):[],w_is_const:()=>!!fe()[Number(he)>>>0],activation:$e(Se),activation_params:zt?Array.from(De().subarray(Number(zt)>>>0,Number(pm)>>>0)):[]})},843975:o=>{i.jb("Gelu",o,void 0)},844027:(o,p,m,b,v,I,R,D,U)=>{i.jb("GroupQueryAttention",o,{numHeads:p,kvNumHeads:m,scale:b,softcap:v,doRotary:I,rotaryInterleaved:R,smoothSoftmax:D,localWindowSize:U})},844244:(o,p,m,b)=>{i.jb("LayerNormalization",o,{axis:p,epsilon:m,simplified:!!b})},844355:(o,p,m,b)=>{i.jb("LayerNormalization",o,{axis:p,epsilon:m,simplified:!!b})},844466:(o,p,m,b,v,I)=>{i.jb("MatMulNBits",o,{k:p,n:m,accuracyLevel:b,bits:v,blockSize:I})},844593:(o,p,m,b,v,I)=>{i.jb("MultiHeadAttention",o,{numHeads:p,isUnidirectional:m,maskFilterValue:b,scale:v,doRotary:I})},844752:(o,p)=>{i.jb("QuickGelu",o,{alpha:p})},844816:(o,p,m,b,v)=>{i.jb("RotaryEmbedding",o,{interleaved:!!p,numHeads:m,rotaryEmbeddingDim:b,scale:v})},844955:(o,p,m)=>{i.jb("SkipLayerNormalization",o,{epsilon:p,simplified:!!m})},845057:(o,p,m)=>{i.jb("SkipLayerNormalization",o,{epsilon:p,simplified:!!m})},845159:(o,p,m,b)=>{i.jb("GatherBlockQuantized",o,{gatherAxis:p,quantizeAxis:m,blockSize:b})},845280:o=>{i.Zb(o)},845314:(o,p)=>i.ac(Number(o),Number(p),i.Fb.dc,i.Fb.errors)};function Vf(o,p,m){return Pa(async()=>{await i.Xb(Number(o),Number(p),Number(m))})}function Hf(){return typeof wasmOffsetConverter<"u"}class jr{constructor(p){gs(this,"name","ExitStatus");this.message=`Program terminated with exit(${p})`,this.status=p}}var aa=o=>{o.terminate(),o.onmessage=()=>{}},Vr=[],sa=o=>{at.length==0&&(ca(),pa(at[0]));var p=at.pop();if(!p)return 6;Wt.push(p),ht[o.Ab]=p,p.Ab=o.Ab;var m={Bb:"run",fc:o.ec,Hb:o.Hb,Ab:o.Ab};return p.postMessage(m,o.Mb),0},nt=0,ye=(o,p,...m)=>{for(var b=2*m.length,v=li(),I=ui(8*b),R=I>>>3,D=0;D<m.length;D++){var U=m[D];typeof U=="bigint"?(ee[R+2*D]=1n,ee[R+2*D+1]=U):(ee[R+2*D]=0n,be()[R+2*D+1>>>0]=U)}return o=ss(o,0,b,I,p),yr(v),o};function Hr(o){if(u)return ye(0,1,o);if(E=o,!(0<nt)){for(var p of Wt)aa(p);for(p of at)aa(p);at=[],Wt=[],ht={},re=!0}g(0,new jr(o))}function oa(o){if(u)return ye(1,0,o);Gr(o)}var Gr=o=>{if(E=o,u)throw oa(o),"unwind";Hr(o)},at=[],Wt=[],ua=[],ht={},la=o=>{var p=o.Ab;delete ht[p],at.push(o),Wt.splice(Wt.indexOf(o),1),o.Ab=0,os(p)};function da(){ua.forEach(o=>o())}var pa=o=>new Promise(p=>{o.onmessage=v=>{var I=(v=v.data).Bb;if(v.Gb&&v.Gb!=mr()){var R=ht[v.Gb];R?R.postMessage(v,v.Mb):T(`Internal error! Worker sent a message "${I}" to target pthread ${v.Gb}, but that thread no longer exists!`)}else I==="checkMailbox"?or():I==="spawnThread"?sa(v):I==="cleanupThread"?la(ht[v.hc]):I==="loaded"?(o.loaded=!0,p(o)):I==="alert"?alert(`Thread ${v.ic}: ${v.text}`):v.target==="setimmediate"?o.postMessage(v):I==="callHandler"?i[v.Qb](...v.args):I&&T(`worker sent an unknown command ${I}`)},o.onerror=v=>{throw T(`worker sent an error! ${v.filename}:${v.lineno}: ${v.message}`),v};var m,b=[];for(m of[])i.propertyIsEnumerable(m)&&b.push(m);o.postMessage({Bb:"load",Rb:b,kc:S,lc:k})});function ca(){var o=new Worker((()=>{let p=URL;return import.meta.url>"file:"&&import.meta.url<"file;"?new p("ort.bundle.min.mjs",import.meta.url):new URL(import.meta.url)})(),{type:"module",workerData:"em-pthread",name:"em-pthread"});at.push(o)}var Gf=o=>{Ee();var p=ne()[o+52>>>2>>>0];o=ne()[o+56>>>2>>>0],ds(p,p-o),yr(p)},Kf=(o,p)=>{nt=0,o=ps(o,p),0<nt?E=o:oi(o)};class Xf{constructor(p){this.Ib=p-24}}function Zf(o,p,m){var b=new Xf(o>>>=0);throw p>>>=0,m>>>=0,ne()[b.Ib+16>>>2>>>0]=0,ne()[b.Ib+4>>>2>>>0]=p,ne()[b.Ib+8>>>2>>>0]=m,o}function fa(o,p,m,b){return u?ye(2,1,o,p,m,b):ha(o,p,m,b)}function ha(o,p,m,b){if(o>>>=0,m>>>=0,b>>>=0,l===void 0)return 6;var v=[];return u&&v.length===0?fa(o,p>>>=0,m,b):(o={ec:m,Ab:o,Hb:b,Mb:v},u?(o.Bb="spawnThread",postMessage(o,v),0):sa(o))}var ma=typeof TextDecoder<"u"?new TextDecoder:void 0,ga=(o,p=0,m=NaN)=>{var b=(p>>>=0)+m;for(m=p;o[m]&&!(m>=b);)++m;if(16<m-p&&o.buffer&&ma)return ma.decode(o.buffer instanceof ArrayBuffer?o.subarray(p,m):o.slice(p,m));for(b="";p<m;){var v=o[p++];if(128&v){var I=63&o[p++];if((224&v)==192)b+=String.fromCharCode((31&v)<<6|I);else{var R=63&o[p++];65536>(v=(240&v)==224?(15&v)<<12|I<<6|R:(7&v)<<18|I<<12|R<<6|63&o[p++])?b+=String.fromCharCode(v):(v-=65536,b+=String.fromCharCode(55296|v>>10,56320|1023&v))}}else b+=String.fromCharCode(v)}return b},$e=(o,p)=>(o>>>=0)?ga(B(),o,p):"";function ya(o,p,m){return u?ye(3,1,o,p,m):0}function _a(o,p){if(u)return ye(4,1,o,p)}var ba=o=>{for(var p=0,m=0;m<o.length;++m){var b=o.charCodeAt(m);127>=b?p++:2047>=b?p+=2:55296<=b&&57343>=b?(p+=4,++m):p+=3}return p},Et=(o,p,m)=>{var b=B();if(p>>>=0,0<m){var v=p;m=p+m-1;for(var I=0;I<o.length;++I){var R=o.charCodeAt(I);if(55296<=R&&57343>=R&&(R=65536+((1023&R)<<10)|1023&o.charCodeAt(++I)),127>=R){if(p>=m)break;b[p++>>>0]=R}else{if(2047>=R){if(p+1>=m)break;b[p++>>>0]=192|R>>6}else{if(65535>=R){if(p+2>=m)break;b[p++>>>0]=224|R>>12}else{if(p+3>=m)break;b[p++>>>0]=240|R>>18,b[p++>>>0]=128|R>>12&63}b[p++>>>0]=128|R>>6&63}b[p++>>>0]=128|63&R}}b[p>>>0]=0,o=p-v}else o=0;return o};function wa(o,p){if(u)return ye(5,1,o,p)}function $a(o,p,m){if(u)return ye(6,1,o,p,m)}function va(o,p,m){return u?ye(7,1,o,p,m):0}function xa(o,p){if(u)return ye(8,1,o,p)}function Ta(o,p,m){if(u)return ye(9,1,o,p,m)}function Sa(o,p,m,b){if(u)return ye(10,1,o,p,m,b)}function ka(o,p,m,b){if(u)return ye(11,1,o,p,m,b)}function Ia(o,p,m,b){if(u)return ye(12,1,o,p,m,b)}function Ea(o){if(u)return ye(13,1,o)}function Ca(o,p){if(u)return ye(14,1,o,p)}function za(o,p,m){if(u)return ye(15,1,o,p,m)}var Aa,st,Qf=()=>it(""),Ge=o=>{for(var p="";B()[o>>>0];)p+=Aa[B()[o++>>>0]];return p},Kr={},Xr={},Yf={};function Ye(o,p,m={}){return(function(b,v,I={}){var R=v.name;if(!b)throw new st(`type "${R}" must have a positive integer typeid pointer`);if(Xr.hasOwnProperty(b)){if(I.Sb)return;throw new st(`Cannot register type '${R}' twice`)}Xr[b]=v,delete Yf[b],Kr.hasOwnProperty(b)&&(v=Kr[b],delete Kr[b],v.forEach(D=>D()))})(o,p,m)}var Oa=(o,p,m)=>{switch(p){case 1:return m?b=>fe()[b>>>0]:b=>B()[b>>>0];case 2:return m?b=>W()[b>>>1>>>0]:b=>te()[b>>>1>>>0];case 4:return m?b=>A()[b>>>2>>>0]:b=>ne()[b>>>2>>>0];case 8:return m?b=>ee[b>>>3]:b=>oe[b>>>3];default:throw new TypeError(`invalid integer width (${p}): ${o}`)}};function Jf(o,p,m){m>>>=0,Ye(o>>>=0,{name:p=Ge(p>>>0),fromWireType:b=>b,toWireType:function(b,v){if(typeof v!="bigint"&&typeof v!="number")throw v=v===null?"null":(b=typeof v)=="object"||b==="array"||b==="function"?v.toString():""+v,new TypeError(`Cannot convert "${v}" to ${this.name}`);return typeof v=="number"&&(v=BigInt(v)),v},Cb:ot,readValueFromPointer:Oa(p,m,p.indexOf("u")==-1),Db:null})}var ot=8;function eh(o,p,m,b){Ye(o>>>=0,{name:p=Ge(p>>>0),fromWireType:function(v){return!!v},toWireType:function(v,I){return I?m:b},Cb:ot,readValueFromPointer:function(v){return this.fromWireType(B()[v>>>0])},Db:null})}var Zr=[],Je=[];function Qr(o){9<(o>>>=0)&&--Je[o+1]==0&&(Je[o]=void 0,Zr.push(o))}var Ce=o=>{if(!o)throw new st("Cannot use deleted val. handle = "+o);return Je[o]},Re=o=>{switch(o){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:let p=Zr.pop()||Je.length;return Je[p]=o,Je[p+1]=1,p}};function Yr(o){return this.fromWireType(ne()[o>>>2>>>0])}var th={name:"emscripten::val",fromWireType:o=>{var p=Ce(o);return Qr(o),p},toWireType:(o,p)=>Re(p),Cb:ot,readValueFromPointer:Yr,Db:null};function rh(o){return Ye(o>>>0,th)}var ih=(o,p)=>{switch(p){case 4:return function(m){return this.fromWireType(De()[m>>>2>>>0])};case 8:return function(m){return this.fromWireType(be()[m>>>3>>>0])};default:throw new TypeError(`invalid float width (${p}): ${o}`)}};function nh(o,p,m){m>>>=0,Ye(o>>>=0,{name:p=Ge(p>>>0),fromWireType:b=>b,toWireType:(b,v)=>v,Cb:ot,readValueFromPointer:ih(p,m),Db:null})}function ah(o,p,m,b,v){if(o>>>=0,m>>>=0,p=Ge(p>>>0),v===-1&&(v=4294967295),v=D=>D,b===0){var I=32-8*m;v=D=>D<<I>>>I}var R=p.includes("unsigned")?function(D,U){return U>>>0}:function(D,U){return U};Ye(o,{name:p,fromWireType:v,toWireType:R,Cb:ot,readValueFromPointer:Oa(p,m,b!==0),Db:null})}function sh(o,p,m){function b(I){var R=ne()[I>>>2>>>0];return I=ne()[I+4>>>2>>>0],new v(fe().buffer,I,R)}var v=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array][p];Ye(o>>>=0,{name:m=Ge(m>>>0),fromWireType:b,Cb:ot,readValueFromPointer:b},{Sb:!0})}function oh(o,p){Ye(o>>>=0,{name:p=Ge(p>>>0),fromWireType:function(m){for(var b,v=ne()[m>>>2>>>0],I=m+4,R=I,D=0;D<=v;++D){var U=I+D;D!=v&&B()[U>>>0]!=0||(R=$e(R,U-R),b===void 0?b=R:(b+="\0",b+=R),R=U+1)}return Xe(m),b},toWireType:function(m,b){b instanceof ArrayBuffer&&(b=new Uint8Array(b));var v=typeof b=="string";if(!(v||b instanceof Uint8Array||b instanceof Uint8ClampedArray||b instanceof Int8Array))throw new st("Cannot pass non-string to std::string");var I=v?ba(b):b.length,R=gr(4+I+1),D=R+4;if(ne()[R>>>2>>>0]=I,v)Et(b,D,I+1);else if(v)for(v=0;v<I;++v){var U=b.charCodeAt(v);if(255<U)throw Xe(R),new st("String has UTF-16 code units that do not fit in 8 bits");B()[D+v>>>0]=U}else for(v=0;v<I;++v)B()[D+v>>>0]=b[v];return m!==null&&m.push(Xe,R),R},Cb:ot,readValueFromPointer:Yr,Db(m){Xe(m)}})}var Ra=typeof TextDecoder<"u"?new TextDecoder("utf-16le"):void 0,uh=(o,p)=>{for(var m=o>>1,b=m+p/2;!(m>=b)&&te()[m>>>0];)++m;if(32<(m<<=1)-o&&Ra)return Ra.decode(B().slice(o,m));for(m="",b=0;!(b>=p/2);++b){var v=W()[o+2*b>>>1>>>0];if(v==0)break;m+=String.fromCharCode(v)}return m},lh=(o,p,m)=>{if(m??(m=2147483647),2>m)return 0;var b=p;m=(m-=2)<2*o.length?m/2:o.length;for(var v=0;v<m;++v){var I=o.charCodeAt(v);W()[p>>>1>>>0]=I,p+=2}return W()[p>>>1>>>0]=0,p-b},dh=o=>2*o.length,ph=(o,p)=>{for(var m=0,b="";!(m>=p/4);){var v=A()[o+4*m>>>2>>>0];if(v==0)break;++m,65536<=v?(v-=65536,b+=String.fromCharCode(55296|v>>10,56320|1023&v)):b+=String.fromCharCode(v)}return b},ch=(o,p,m)=>{if(p>>>=0,m??(m=2147483647),4>m)return 0;var b=p;m=b+m-4;for(var v=0;v<o.length;++v){var I=o.charCodeAt(v);if(55296<=I&&57343>=I&&(I=65536+((1023&I)<<10)|1023&o.charCodeAt(++v)),A()[p>>>2>>>0]=I,(p+=4)+4>m)break}return A()[p>>>2>>>0]=0,p-b},fh=o=>{for(var p=0,m=0;m<o.length;++m){var b=o.charCodeAt(m);55296<=b&&57343>=b&&++m,p+=4}return p};function hh(o,p,m){if(o>>>=0,p>>>=0,m=Ge(m>>>=0),p===2)var b=uh,v=lh,I=dh,R=D=>te()[D>>>1>>>0];else p===4&&(b=ph,v=ch,I=fh,R=D=>ne()[D>>>2>>>0]);Ye(o,{name:m,fromWireType:D=>{for(var U,H=ne()[D>>>2>>>0],se=D+4,le=0;le<=H;++le){var he=D+4+le*p;le!=H&&R(he)!=0||(se=b(se,he-se),U===void 0?U=se:(U+="\0",U+=se),se=he+p)}return Xe(D),U},toWireType:(D,U)=>{if(typeof U!="string")throw new st(`Cannot pass non-string to C++ string type ${m}`);var H=I(U),se=gr(4+H+p);return ne()[se>>>2>>>0]=H/p,v(U,se+4,H+p),D!==null&&D.push(Xe,se),se},Cb:ot,readValueFromPointer:Yr,Db(D){Xe(D)}})}function mh(o,p){Ye(o>>>=0,{Tb:!0,name:p=Ge(p>>>0),Cb:0,fromWireType:()=>{},toWireType:()=>{}})}function gh(o){si(o>>>0,!s,1,!a,131072,!1),da()}var Jr=o=>{if(!re)try{if(o(),!(0<nt))try{u?oi(E):Gr(E)}catch(p){p instanceof jr||p=="unwind"||g(0,p)}}catch(p){p instanceof jr||p=="unwind"||g(0,p)}};function ei(o){o>>>=0,typeof Atomics.jc=="function"&&(Atomics.jc(A(),o>>>2,o).value.then(or),o+=128,Atomics.store(A(),o>>>2,1))}var or=()=>{var o=mr();o&&(ei(o),Jr(ls))};function yh(o,p){(o>>>=0)==p>>>0?setTimeout(or):u?postMessage({Gb:o,Bb:"checkMailbox"}):(o=ht[o])&&o.postMessage({Bb:"checkMailbox"})}var ti=[];function _h(o,p,m,b,v){for(p>>>=0,b/=2,ti.length=b,m=v>>>0>>>3,v=0;v<b;v++)ti[v]=ee[m+2*v]?ee[m+2*v+1]:be()[m+2*v+1>>>0];return(p?Fr[p]:dm[o])(...ti)}var bh=()=>{nt=0};function wh(o){o>>>=0,u?postMessage({Bb:"cleanupThread",hc:o}):la(ht[o])}function $h(o){}var ur=(o,p)=>{var m=Xr[o];if(m===void 0)throw o=is(o),m=Ge(o),Xe(o),new st(`${p} has unknown type ${m}`);return m},Ma=(o,p,m)=>{var b=[];return o=o.toWireType(b,m),b.length&&(ne()[p>>>2>>>0]=Re(b)),o};function vh(o,p,m){return p>>>=0,m>>>=0,o=Ce(o>>>0),p=ur(p,"emval::as"),Ma(p,m,o)}function xh(o,p){return p>>>=0,o=Ce(o>>>0),(p=ur(p,"emval::as")).toWireType(null,o)}var lr=o=>{try{o()}catch(p){it(p)}},ut=0,Ke=null,Ba=0,dr=[],Na={},Da={},Th=0,ri=null,Sh=[];function Pa(o){return(function(p){if(!re){if(ut===0){var m=!1,b=!1;p((v=0)=>{if(!re&&(Ba=v,m=!0,b)){ut=2,lr(()=>hs(Ke)),typeof MainLoop<"u"&&MainLoop.Pb&&MainLoop.resume(),v=!1;try{var I=(function(){var U=A()[Ke+8>>>2>>>0];return U=Z[Da[U]],--nt,U()})()}catch(U){I=U,v=!0}var R=!1;if(!Ke){var D=ri;D&&(ri=null,(v?D.reject:D.resolve)(I),R=!0)}if(v&&!R)throw I}}),b=!0,m||(ut=1,Ke=(function(){var v=gr(65548),I=v+12;ne()[v>>>2>>>0]=I,ne()[v+4>>>2>>>0]=I+65536,I=dr[0];var R=Na[I];return R===void 0&&(R=Th++,Na[I]=R,Da[R]=I),I=R,A()[v+8>>>2>>>0]=I,v})(),typeof MainLoop<"u"&&MainLoop.Pb&&MainLoop.pause(),lr(()=>cs(Ke)))}else ut===2?(ut=0,lr(ms),Xe(Ke),Ke=null,Sh.forEach(Jr)):it(`invalid state: ${ut}`);return Ba}})(p=>{o().then(p)})}function kh(o){return o>>>=0,Pa(async()=>{var p=await Ce(o);return Re(p)})}var pr=[];function Ih(o,p,m,b){return m>>>=0,b>>>=0,(o=pr[o>>>0])(null,p=Ce(p>>>0),m,b)}var Eh={},cr=o=>{var p=Eh[o];return p===void 0?Ge(o):p};function Ch(o,p,m,b,v){return m>>>=0,b>>>=0,v>>>=0,(o=pr[o>>>0])(p=Ce(p>>>0),p[m=cr(m)],b,v)}var La=()=>typeof globalThis=="object"?globalThis:Function("return this")();function zh(o){return(o>>>=0)==0?Re(La()):(o=cr(o),Re(La()[o]))}var Ah=o=>{var p=pr.length;return pr.push(o),p},Oh=(o,p)=>{for(var m=Array(o),b=0;b<o;++b)m[b]=ur(ne()[p+4*b>>>2>>>0],"parameter "+b);return m},Ua=(o,p)=>Object.defineProperty(p,"name",{value:o});function Rh(o,p,m){var b=(p=Oh(o,p>>>0)).shift();o--;var v=`return function (obj, func, destructorsRef, args) {
`,I=0,R=[];m===0&&R.push("obj");for(var D=["retType"],U=[b],H=0;H<o;++H)R.push("arg"+H),D.push("argType"+H),U.push(p[H]),v+=`  var arg${H} = argType${H}.readValueFromPointer(args${I?"+"+I:""});
`,I+=p[H].Cb;return v+=`  var rv = ${m===1?"new func":"func.call"}(${R.join(", ")});
`,b.Tb||(D.push("emval_returnValue"),U.push(Ma),v+=`  return emval_returnValue(retType, destructorsRef, rv);
`),D.push(v+`};
`),o=(function(se){var le=Function;if(!(le instanceof Function))throw new TypeError(`new_ called with constructor type ${typeof le} which is not a function`);var he=Ua(le.name||"unknownFunctionName",function(){});return he.prototype=le.prototype,he=new he,(se=le.apply(he,se))instanceof Object?se:he})(D)(...U),m=`methodCaller<(${p.map(se=>se.name).join(", ")}) => ${b.name}>`,Ah(Ua(m,o))}function Mh(o){return o=cr(o>>>0),Re(i[o])}function Bh(o,p){return p>>>=0,o=Ce(o>>>0),p=Ce(p),Re(o[p])}function Nh(o){9<(o>>>=0)&&(Je[o+1]+=1)}function Dh(){return Re([])}function Ph(o){o=Ce(o>>>0);for(var p=Array(o.length),m=0;m<o.length;m++)p[m]=o[m];return Re(p)}function Lh(o){return Re(cr(o>>>0))}function Uh(){return Re({})}function Wh(o){for(var p=Ce(o>>>=0);p.length;){var m=p.pop();p.pop()(m)}Qr(o)}function qh(o,p,m){p>>>=0,m>>>=0,o=Ce(o>>>0),p=Ce(p),m=Ce(m),o[p]=m}function Fh(o,p){return p>>>=0,o=(o=ur(o>>>0,"_emval_take_value")).readValueFromPointer(p),Re(o)}function jh(o,p){o=-9007199254740992>o||9007199254740992<o?NaN:Number(o),p>>>=0,o=new Date(1e3*o),A()[p>>>2>>>0]=o.getUTCSeconds(),A()[p+4>>>2>>>0]=o.getUTCMinutes(),A()[p+8>>>2>>>0]=o.getUTCHours(),A()[p+12>>>2>>>0]=o.getUTCDate(),A()[p+16>>>2>>>0]=o.getUTCMonth(),A()[p+20>>>2>>>0]=o.getUTCFullYear()-1900,A()[p+24>>>2>>>0]=o.getUTCDay(),o=(o.getTime()-Date.UTC(o.getUTCFullYear(),0,1,0,0,0,0))/864e5|0,A()[p+28>>>2>>>0]=o}var Wa=o=>o%4==0&&(o%100!=0||o%400==0),qa=[0,31,60,91,121,152,182,213,244,274,305,335],Fa=[0,31,59,90,120,151,181,212,243,273,304,334];function Vh(o,p){o=-9007199254740992>o||9007199254740992<o?NaN:Number(o),p>>>=0,o=new Date(1e3*o),A()[p>>>2>>>0]=o.getSeconds(),A()[p+4>>>2>>>0]=o.getMinutes(),A()[p+8>>>2>>>0]=o.getHours(),A()[p+12>>>2>>>0]=o.getDate(),A()[p+16>>>2>>>0]=o.getMonth(),A()[p+20>>>2>>>0]=o.getFullYear()-1900,A()[p+24>>>2>>>0]=o.getDay();var m=(Wa(o.getFullYear())?qa:Fa)[o.getMonth()]+o.getDate()-1|0;A()[p+28>>>2>>>0]=m,A()[p+36>>>2>>>0]=-60*o.getTimezoneOffset(),m=new Date(o.getFullYear(),6,1).getTimezoneOffset();var b=new Date(o.getFullYear(),0,1).getTimezoneOffset();o=0|(m!=b&&o.getTimezoneOffset()==Math.min(b,m)),A()[p+32>>>2>>>0]=o}function Hh(o){o>>>=0;var p=new Date(A()[o+20>>>2>>>0]+1900,A()[o+16>>>2>>>0],A()[o+12>>>2>>>0],A()[o+8>>>2>>>0],A()[o+4>>>2>>>0],A()[o>>>2>>>0],0),m=A()[o+32>>>2>>>0],b=p.getTimezoneOffset(),v=new Date(p.getFullYear(),6,1).getTimezoneOffset(),I=new Date(p.getFullYear(),0,1).getTimezoneOffset(),R=Math.min(I,v);return 0>m?A()[o+32>>>2>>>0]=+(v!=I&&R==b):0<m!=(R==b)&&(v=Math.max(I,v),p.setTime(p.getTime()+6e4*((0<m?R:v)-b))),A()[o+24>>>2>>>0]=p.getDay(),m=(Wa(p.getFullYear())?qa:Fa)[p.getMonth()]+p.getDate()-1|0,A()[o+28>>>2>>>0]=m,A()[o>>>2>>>0]=p.getSeconds(),A()[o+4>>>2>>>0]=p.getMinutes(),A()[o+8>>>2>>>0]=p.getHours(),A()[o+12>>>2>>>0]=p.getDate(),A()[o+16>>>2>>>0]=p.getMonth(),A()[o+20>>>2>>>0]=p.getYear(),o=p.getTime(),BigInt(isNaN(o)?-1:o/1e3)}function ja(o,p,m,b,v,I,R){return u?ye(16,1,o,p,m,b,v,I,R):-52}function Va(o,p,m,b,v,I){if(u)return ye(17,1,o,p,m,b,v,I)}var qt={},Gh=()=>performance.timeOrigin+performance.now();function Ha(o,p){if(u)return ye(18,1,o,p);if(qt[o]&&(clearTimeout(qt[o].id),delete qt[o]),!p)return 0;var m=setTimeout(()=>{delete qt[o],Jr(()=>us(o,performance.timeOrigin+performance.now()))},p);return qt[o]={id:m,qc:p},0}function Kh(o,p,m,b){o>>>=0,p>>>=0,m>>>=0,b>>>=0;var v=new Date().getFullYear(),I=new Date(v,0,1).getTimezoneOffset();v=new Date(v,6,1).getTimezoneOffset();var R=Math.max(I,v);ne()[o>>>2>>>0]=60*R,A()[p>>>2>>>0]=+(I!=v),o=(p=D=>{var U=Math.abs(D);return`UTC${0<=D?"-":"+"}${String(Math.floor(U/60)).padStart(2,"0")}${String(U%60).padStart(2,"0")}`})(I),p=p(v),v<I?(Et(o,m,17),Et(p,b,17)):(Et(o,b,17),Et(p,m,17))}var Xh=()=>Date.now(),Zh=1;function Qh(o,p,m){if(!(0<=o&&3>=o))return 28;if(o===0)o=Date.now();else{if(!Zh)return 52;o=performance.timeOrigin+performance.now()}return ee[m>>>0>>>3]=BigInt(Math.round(1e6*o)),0}var ii=[],Ga=(o,p)=>{ii.length=0;for(var m;m=B()[o++>>>0];){var b=m!=105;p+=(b&=m!=112)&&p%8?4:0,ii.push(m==112?ne()[p>>>2>>>0]:m==106?ee[p>>>3]:m==105?A()[p>>>2>>>0]:be()[p>>>3>>>0]),p+=b?8:4}return ii};function Yh(o,p,m){return o>>>=0,p=Ga(p>>>0,m>>>0),Fr[o](...p)}function Jh(o,p,m){return o>>>=0,p=Ga(p>>>0,m>>>0),Fr[o](...p)}var em=()=>{};function tm(o,p){return T($e(o>>>0,p>>>0))}var rm=()=>{throw nt+=1,"unwind"};function im(){return 4294901760}var nm=()=>navigator.hardwareConcurrency;function am(){return it("Cannot use emscripten_pc_get_function without -sUSE_OFFSET_CONVERTER"),0}function sm(o){o>>>=0;var p=B().length;if(o<=p||4294901760<o)return!1;for(var m=1;4>=m;m*=2){var b=p*(1+.2/m);b=Math.min(b,o+100663296);e:{b=(Math.min(4294901760,65536*Math.ceil(Math.max(o,b)/65536))-S.buffer.byteLength+65535)/65536|0;try{S.grow(b),Ee();var v=1;break e}catch{}v=void 0}if(v)return!0}return!1}var fr=()=>(it("Cannot use convertFrameToPC (needed by __builtin_return_address) without -sUSE_OFFSET_CONVERTER"),0),Ct={},Ka=o=>{o.forEach(p=>{var m=fr();m&&(Ct[m]=p)})};function om(){var o=Error().stack.toString().split(`
`);return o[0]=="Error"&&o.shift(),Ka(o),Ct.Lb=fr(),Ct.cc=o,Ct.Lb}function um(o,p,m){if(o>>>=0,p>>>=0,Ct.Lb==o)var b=Ct.cc;else(b=Error().stack.toString().split(`
`))[0]=="Error"&&b.shift(),Ka(b);for(var v=3;b[v]&&fr()!=o;)++v;for(o=0;o<m&&b[o+v];++o)A()[p+4*o>>>2>>>0]=fr();return o}var ni,ai={},Xa=()=>{if(!ni){var o,p={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:"./this.program"};for(o in ai)ai[o]===void 0?delete p[o]:p[o]=ai[o];var m=[];for(o in p)m.push(`${o}=${p[o]}`);ni=m}return ni};function Za(o,p){if(u)return ye(19,1,o,p);o>>>=0,p>>>=0;var m=0;return Xa().forEach((b,v)=>{var I=p+m;for(v=ne()[o+4*v>>>2>>>0]=I,I=0;I<b.length;++I)fe()[v++>>>0]=b.charCodeAt(I);fe()[v>>>0]=0,m+=b.length+1}),0}function Qa(o,p){if(u)return ye(20,1,o,p);o>>>=0,p>>>=0;var m=Xa();ne()[o>>>2>>>0]=m.length;var b=0;return m.forEach(v=>b+=v.length+1),ne()[p>>>2>>>0]=b,0}function Ya(o){return u?ye(21,1,o):52}function Ja(o,p,m,b){return u?ye(22,1,o,p,m,b):52}function es(o,p,m,b){return u?ye(23,1,o,p,m,b):70}var lm=[null,[],[]];function ts(o,p,m,b){if(u)return ye(24,1,o,p,m,b);p>>>=0,m>>>=0,b>>>=0;for(var v=0,I=0;I<m;I++){var R=ne()[p>>>2>>>0],D=ne()[p+4>>>2>>>0];p+=8;for(var U=0;U<D;U++){var H=B()[R+U>>>0],se=lm[o];H===0||H===10?((o===1?_:T)(ga(se)),se.length=0):se.push(H)}v+=D}return ne()[b>>>2>>>0]=v,0}u||(function(){for(var o=i.numThreads-1;o--;)ca();Vr.unshift(()=>{Lt++,(function(p){u?p():Promise.all(at.map(pa)).then(p)})(()=>ia())})})();for(var rs=Array(256),hr=0;256>hr;++hr)rs[hr]=String.fromCharCode(hr);Aa=rs,st=i.BindingError=class extends Error{constructor(o){super(o),this.name="BindingError"}},i.InternalError=class extends Error{constructor(o){super(o),this.name="InternalError"}},Je.push(0,1,void 0,1,null,1,!0,1,!1,1),i.count_emval_handles=()=>Je.length/2-5-Zr.length;var Z,dm=[Hr,oa,fa,ya,_a,wa,$a,va,xa,Ta,Sa,ka,Ia,Ea,Ca,za,ja,Va,Ha,Za,Qa,Ya,Ja,es,ts];(async function(){function o(b,v){return Z=b.exports,Z=(function(){var I=Z,R={};for(let[D,U]of Object.entries(I))R[D]=typeof U=="function"?(...H)=>{dr.push(D);try{return U(...H)}finally{re||(dr.pop(),Ke&&ut===1&&dr.length===0&&(ut=0,nt+=1,lr(fs),typeof Fibers<"u"&&Fibers.rc()))}}:U;return R})(),Z=(function(){var I=Z,R=U=>H=>U(H)>>>0,D=U=>()=>U()>>>0;return(I=Object.assign({},I)).Da=R(I.Da),I.fb=D(I.fb),I.hb=R(I.hb),I.tb=R(I.tb),I.ub=D(I.ub),I.__cxa_get_exception_ptr=R(I.__cxa_get_exception_ptr),I})(),ua.push(Z.ib),k=v,ia(),Z}Lt++;var p=na();if(i.instantiateWasm)return new Promise(b=>{i.instantiateWasm(p,(v,I)=>{o(v,I),b(v.exports)})});if(u)return new Promise(b=>{He=v=>{var I=new WebAssembly.Instance(v,na());b(o(I,v))}});sr??(sr=i.locateFile?i.locateFile?i.locateFile("ort-wasm-simd-threaded.jsep.wasm",w):w+"ort-wasm-simd-threaded.jsep.wasm":new URL("ort-wasm-simd-threaded.jsep.wasm",import.meta.url).href);try{var m=await(async function(b){var v=sr;if(!Y&&typeof WebAssembly.instantiateStreaming=="function"&&!Q(v))try{var I=fetch(v,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(I,b)}catch(R){T(`wasm streaming compile failed: ${R}`),T("falling back to ArrayBuffer instantiation")}return(async function(R,D){try{var U=await(async function(H){if(!Y)try{var se=await c(H);return new Uint8Array(se)}catch{}if(H==sr&&Y)H=new Uint8Array(Y);else{if(!h)throw"both async and sync fetching of the wasm failed";H=h(H)}return H})(R);return await WebAssembly.instantiate(U,D)}catch(H){T(`failed to asynchronously prepare wasm: ${H}`),it(H)}})(v,b)})(p);return o(m.instance,m.module)}catch(b){return r(b),Promise.reject(b)}})();var is=o=>(is=Z.Da)(o),ns=()=>(ns=Z.Ea)();i._OrtInit=(o,p)=>(i._OrtInit=Z.Fa)(o,p),i._OrtGetLastError=(o,p)=>(i._OrtGetLastError=Z.Ga)(o,p),i._OrtCreateSessionOptions=(o,p,m,b,v,I,R,D,U,H)=>(i._OrtCreateSessionOptions=Z.Ha)(o,p,m,b,v,I,R,D,U,H),i._OrtAppendExecutionProvider=(o,p,m,b,v)=>(i._OrtAppendExecutionProvider=Z.Ia)(o,p,m,b,v),i._OrtAddFreeDimensionOverride=(o,p,m)=>(i._OrtAddFreeDimensionOverride=Z.Ja)(o,p,m),i._OrtAddSessionConfigEntry=(o,p,m)=>(i._OrtAddSessionConfigEntry=Z.Ka)(o,p,m),i._OrtReleaseSessionOptions=o=>(i._OrtReleaseSessionOptions=Z.La)(o),i._OrtCreateSession=(o,p,m)=>(i._OrtCreateSession=Z.Ma)(o,p,m),i._OrtReleaseSession=o=>(i._OrtReleaseSession=Z.Na)(o),i._OrtGetInputOutputCount=(o,p,m)=>(i._OrtGetInputOutputCount=Z.Oa)(o,p,m),i._OrtGetInputOutputMetadata=(o,p,m,b)=>(i._OrtGetInputOutputMetadata=Z.Pa)(o,p,m,b),i._OrtFree=o=>(i._OrtFree=Z.Qa)(o),i._OrtCreateTensor=(o,p,m,b,v,I)=>(i._OrtCreateTensor=Z.Ra)(o,p,m,b,v,I),i._OrtGetTensorData=(o,p,m,b,v)=>(i._OrtGetTensorData=Z.Sa)(o,p,m,b,v),i._OrtReleaseTensor=o=>(i._OrtReleaseTensor=Z.Ta)(o),i._OrtCreateRunOptions=(o,p,m,b)=>(i._OrtCreateRunOptions=Z.Ua)(o,p,m,b),i._OrtAddRunConfigEntry=(o,p,m)=>(i._OrtAddRunConfigEntry=Z.Va)(o,p,m),i._OrtReleaseRunOptions=o=>(i._OrtReleaseRunOptions=Z.Wa)(o),i._OrtCreateBinding=o=>(i._OrtCreateBinding=Z.Xa)(o),i._OrtBindInput=(o,p,m)=>(i._OrtBindInput=Z.Ya)(o,p,m),i._OrtBindOutput=(o,p,m,b)=>(i._OrtBindOutput=Z.Za)(o,p,m,b),i._OrtClearBoundOutputs=o=>(i._OrtClearBoundOutputs=Z._a)(o),i._OrtReleaseBinding=o=>(i._OrtReleaseBinding=Z.$a)(o),i._OrtRunWithBinding=(o,p,m,b,v)=>(i._OrtRunWithBinding=Z.ab)(o,p,m,b,v),i._OrtRun=(o,p,m,b,v,I,R,D)=>(i._OrtRun=Z.bb)(o,p,m,b,v,I,R,D),i._OrtEndProfiling=o=>(i._OrtEndProfiling=Z.cb)(o),i._JsepOutput=(o,p,m)=>(i._JsepOutput=Z.db)(o,p,m),i._JsepGetNodeName=o=>(i._JsepGetNodeName=Z.eb)(o);var mr=()=>(mr=Z.fb)(),Xe=i._free=o=>(Xe=i._free=Z.gb)(o),gr=i._malloc=o=>(gr=i._malloc=Z.hb)(o),si=(o,p,m,b,v,I)=>(si=Z.kb)(o,p,m,b,v,I),as=()=>(as=Z.lb)(),ss=(o,p,m,b,v)=>(ss=Z.mb)(o,p,m,b,v),os=o=>(os=Z.nb)(o),oi=o=>(oi=Z.ob)(o),us=(o,p)=>(us=Z.pb)(o,p),ls=()=>(ls=Z.qb)(),ds=(o,p)=>(ds=Z.rb)(o,p),yr=o=>(yr=Z.sb)(o),ui=o=>(ui=Z.tb)(o),li=()=>(li=Z.ub)(),ps=i.dynCall_ii=(o,p)=>(ps=i.dynCall_ii=Z.vb)(o,p),cs=o=>(cs=Z.wb)(o),fs=()=>(fs=Z.xb)(),hs=o=>(hs=Z.yb)(o),ms=()=>(ms=Z.zb)();return i.stackSave=()=>li(),i.stackRestore=o=>yr(o),i.stackAlloc=o=>ui(o),i.setValue=function(o,p,m="i8"){switch(m.endsWith("*")&&(m="*"),m){case"i1":case"i8":fe()[o>>>0]=p;break;case"i16":W()[o>>>1>>>0]=p;break;case"i32":A()[o>>>2>>>0]=p;break;case"i64":ee[o>>>3]=BigInt(p);break;case"float":De()[o>>>2>>>0]=p;break;case"double":be()[o>>>3>>>0]=p;break;case"*":ne()[o>>>2>>>0]=p;break;default:it(`invalid type for setValue: ${m}`)}},i.getValue=function(o,p="i8"){switch(p.endsWith("*")&&(p="*"),p){case"i1":case"i8":return fe()[o>>>0];case"i16":return W()[o>>>1>>>0];case"i32":return A()[o>>>2>>>0];case"i64":return ee[o>>>3];case"float":return De()[o>>>2>>>0];case"double":return be()[o>>>3>>>0];case"*":return ne()[o>>>2>>>0];default:it(`invalid type for getValue: ${p}`)}},i.UTF8ToString=$e,i.stringToUTF8=Et,i.lengthBytesUTF8=ba,(function o(){if(0<Lt)Ut=o;else if(u)t(i),ra();else{for(;0<Vr.length;)Vr.shift()(i);0<Lt?Ut=o:(i.calledRun=!0,re||(ra(),t(i)))}})(),i.PTR_SIZE=4,n}),_d=gi,bs=globalThis.self?.name?.startsWith("em-pthread"),bs&&gi()}),yi,dn,ws,ze,bd,br,$s,vs,_i,xs,bi,wd,wi,$d,Cn=P(()=>{"use strict";En(),yi=typeof location>"u"?void 0:location.origin,dn=import.meta.url>"file:"&&import.meta.url<"file;",ws=()=>{if(dn){let e=URL;return new URL(new e("ort.bundle.min.mjs",import.meta.url).href,yi).href}return import.meta.url},ze=ws(),bd=()=>{if(ze&&!ze.startsWith("blob:"))return ze.substring(0,ze.lastIndexOf("/")+1)},br=(e,t)=>{try{let r=t??ze;return(r?new URL(e,r):new URL(e)).origin===yi}catch{return!1}},$s=(e,t)=>{let r=t??ze;try{return(r?new URL(e,r):new URL(e)).href}catch{return}},vs=(e,t)=>`${t??"./"}${e}`,_i=async e=>{let t=await(await fetch(e,{credentials:"same-origin"})).blob();return URL.createObjectURL(t)},xs=async e=>(await import(e)).default,bi=(Pm(),nr(md)).default,wd=async()=>{if(!ze)throw new Error("Failed to load proxy worker: cannot determine the script source URL.");if(br(ze))return[void 0,bi()];let e=await _i(ze);return[e,bi(e)]},wi=(Lm(),nr(yd)).default,$d=async(e,t,r)=>{if(!e&&!t&&wi&&ze&&br(ze))return[void 0,wi];{let i="ort-wasm-simd-threaded.jsep.mjs",n=e??$s(i,t),a=r&&n&&!br(n,t),s=a?await _i(n):n??vs(i,t);return[a?s:void 0,await xs(s)]}}}),$i,wr,jt,vi,Ts,Ss,ks,zn,ge,St=P(()=>{"use strict";Cn(),wr=!1,jt=!1,vi=!1,Ts=()=>{if(typeof SharedArrayBuffer>"u")return!1;try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},Ss=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},ks=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,19,1,17,0,65,1,253,15,65,2,253,15,65,3,253,15,253,147,2,11]))}catch{return!1}},zn=async e=>{if(wr)return Promise.resolve();if(jt)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(vi)throw new Error("previous call to 'initializeWebAssembly()' failed.");jt=!0;let t=e.initTimeout,r=e.numThreads;if(e.simd!==!1){if(e.simd==="relaxed"){if(!ks())throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.")}else if(!Ss())throw new Error("WebAssembly SIMD is not supported in the current environment.")}let i=Ts();r>1&&!i&&(typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+r+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."),e.numThreads=r=1);let n=e.wasmPaths,a=typeof n=="string"?n:void 0,s=n?.mjs,u=s?.href??s,l=n?.wasm,d=l?.href??l,f=e.wasmBinary,[c,h]=await $d(u,a,r>1),y=!1,g=[];if(t>0&&g.push(new Promise(w=>{setTimeout(()=>{y=!0,w()},t)})),g.push(new Promise((w,x)=>{let $={numThreads:r};if(f)$.wasmBinary=f;else if(d||a)$.locateFile=_=>d??a+_;else if(u&&u.indexOf("blob:")!==0)$.locateFile=_=>new URL(_,u).href;else if(c){let _=bd();_&&($.locateFile=T=>_+T)}h($).then(_=>{jt=!1,wr=!0,$i=_,w(),c&&URL.revokeObjectURL(c)},_=>{jt=!1,vi=!0,x(_)})})),await Promise.race(g),y)throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`)},ge=()=>{if(wr&&$i)return $i;throw new Error("WebAssembly is not initialized yet.")}}),Fe,Br,ce,An=P(()=>{"use strict";St(),Fe=(e,t)=>{let r=ge(),i=r.lengthBytesUTF8(e)+1,n=r._malloc(i);return r.stringToUTF8(e,n,i),t.push(n),n},Br=(e,t,r,i)=>{if(typeof e=="object"&&e!==null){if(r.has(e))throw new Error("Circular reference in options");r.add(e)}Object.entries(e).forEach(([n,a])=>{let s=t?t+n:n;if(typeof a=="object")Br(a,s+".",r,i);else if(typeof a=="string"||typeof a=="number")i(s,a.toString());else if(typeof a=="boolean")i(s,a?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof a}`)})},ce=e=>{let t=ge(),r=t.stackSave();try{let i=t.PTR_SIZE,n=t.stackAlloc(2*i);t._OrtGetLastError(n,n+i);let a=Number(t.getValue(n,i===4?"i32":"i64")),s=t.getValue(n+i,"*"),u=s?t.UTF8ToString(s):"";throw new Error(`${e} ERROR_CODE: ${a}, ERROR_MESSAGE: ${u}`)}finally{t.stackRestore(r)}}}),vd,Um=P(()=>{"use strict";St(),An(),vd=e=>{let t=ge(),r=0,i=[],n=e||{};try{if(e?.logSeverityLevel===void 0)n.logSeverityLevel=2;else if(typeof e.logSeverityLevel!="number"||!Number.isInteger(e.logSeverityLevel)||e.logSeverityLevel<0||e.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${e.logSeverityLevel}`);if(e?.logVerbosityLevel===void 0)n.logVerbosityLevel=0;else if(typeof e.logVerbosityLevel!="number"||!Number.isInteger(e.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);e?.terminate===void 0&&(n.terminate=!1);let a=0;return e?.tag!==void 0&&(a=Fe(e.tag,i)),r=t._OrtCreateRunOptions(n.logSeverityLevel,n.logVerbosityLevel,!!n.terminate,a),r===0&&ce("Can't create run options."),e?.extra!==void 0&&Br(e.extra,"",new WeakSet,(s,u)=>{let l=Fe(s,i),d=Fe(u,i);t._OrtAddRunConfigEntry(r,l,d)!==0&&ce(`Can't set a run config entry: ${s} - ${u}.`)}),[r,i]}catch(a){throw r!==0&&t._OrtReleaseRunOptions(r),i.forEach(s=>t._free(s)),a}}}),Is,Es,Cs,Vt,zs,xd,Wm=P(()=>{"use strict";St(),An(),Is=e=>{switch(e){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${e}`)}},Es=e=>{switch(e){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${e}`)}},Cs=e=>{e.extra||(e.extra={}),e.extra.session||(e.extra.session={});let t=e.extra.session;t.use_ort_model_bytes_directly||(t.use_ort_model_bytes_directly="1"),e.executionProviders&&e.executionProviders.some(r=>(typeof r=="string"?r:r.name)==="webgpu")&&(e.enableMemPattern=!1)},Vt=(e,t,r,i)=>{let n=Fe(t,i),a=Fe(r,i);ge()._OrtAddSessionConfigEntry(e,n,a)!==0&&ce(`Can't set a session config entry: ${t} - ${r}.`)},zs=async(e,t,r)=>{for(let i of t){let n=typeof i=="string"?i:i.name,a=[];switch(n){case"webnn":if(n="WEBNN",typeof i!="string"){let f=i?.deviceType;f&&Vt(e,"deviceType",f,r)}break;case"webgpu":if(n="JS",typeof i!="string"){let f=i;if(f?.preferredLayout){if(f.preferredLayout!=="NCHW"&&f.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${f.preferredLayout}`);Vt(e,"preferredLayout",f.preferredLayout,r)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${n}`)}let s=Fe(n,r),u=a.length,l=0,d=0;if(u>0){l=ge()._malloc(u*ge().PTR_SIZE),r.push(l),d=ge()._malloc(u*ge().PTR_SIZE),r.push(d);for(let f=0;f<u;f++)ge().setValue(l+f*ge().PTR_SIZE,a[f][0],"*"),ge().setValue(d+f*ge().PTR_SIZE,a[f][1],"*")}await ge()._OrtAppendExecutionProvider(e,s,l,d,u)!==0&&ce(`Can't append execution provider: ${n}.`)}},xd=async e=>{let t=ge(),r=0,i=[],n=e||{};Cs(n);try{let a=Is(n.graphOptimizationLevel??"all"),s=Es(n.executionMode??"sequential"),u=typeof n.logId=="string"?Fe(n.logId,i):0,l=n.logSeverityLevel??2;if(!Number.isInteger(l)||l<0||l>4)throw new Error(`log serverity level is not valid: ${l}`);let d=n.logVerbosityLevel??0;if(!Number.isInteger(d)||d<0||d>4)throw new Error(`log verbosity level is not valid: ${d}`);let f=typeof n.optimizedModelFilePath=="string"?Fe(n.optimizedModelFilePath,i):0;if(r=t._OrtCreateSessionOptions(a,!!n.enableCpuMemArena,!!n.enableMemPattern,s,!!n.enableProfiling,0,u,l,d,f),r===0&&ce("Can't create session options."),n.executionProviders&&await zs(r,n.executionProviders,i),n.enableGraphCapture!==void 0){if(typeof n.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${n.enableGraphCapture}`);Vt(r,"enableGraphCapture",n.enableGraphCapture.toString(),i)}if(n.freeDimensionOverrides)for(let[c,h]of Object.entries(n.freeDimensionOverrides)){if(typeof c!="string")throw new Error(`free dimension override name must be a string: ${c}`);if(typeof h!="number"||!Number.isInteger(h)||h<0)throw new Error(`free dimension override value must be a non-negative integer: ${h}`);let y=Fe(c,i);t._OrtAddFreeDimensionOverride(r,y,h)!==0&&ce(`Can't set a free dimension override: ${c} - ${h}.`)}return n.extra!==void 0&&Br(n.extra,"",new WeakSet,(c,h)=>{Vt(r,c,h,i)}),[r,i]}catch(a){throw r!==0&&t._OrtReleaseSessionOptions(r)!==0&&ce("Can't release session options."),i.forEach(s=>t._free(s)),a}}}),Ot,tt,$t,On,Nr,Rn,Mn,pn,J=P(()=>{"use strict";Ot=e=>{switch(e){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;case"int4":return 22;case"uint4":return 21;default:throw new Error(`unsupported data type: ${e}`)}},tt=e=>{switch(e){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";case 22:return"int4";case 21:return"uint4";default:throw new Error(`unsupported data type: ${e}`)}},$t=(e,t)=>{let r=[-1,4,1,1,2,2,4,8,-1,1,2,8,4,8,-1,-1,-1,-1,-1,-1,-1,.5,.5][e],i=typeof t=="number"?t:t.reduce((n,a)=>n*a,1);return r>0?Math.ceil(i*r):void 0},On=e=>{switch(e){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${e}`)}},Nr=e=>{switch(e){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${e}`)}},Rn=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Mn=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint64"||e==="int8"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",pn=e=>{switch(e){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;case"ml-tensor":return 5;default:throw new Error(`unsupported data location: ${e}`)}}}),Bn,Td=P(()=>{"use strict";En(),Bn=async e=>{if(typeof e=="string"){let t=await fetch(e);if(!t.ok)throw new Error(`failed to load external data file: ${e}`);let r=t.headers.get("Content-Length"),i=r?parseInt(r,10):0;if(i<1073741824)return new Uint8Array(await t.arrayBuffer());{if(!t.body)throw new Error(`failed to load external data file: ${e}, no response body.`);let n=t.body.getReader(),a;try{a=new ArrayBuffer(i)}catch(u){if(u instanceof RangeError){let l=Math.ceil(i/65536);a=new WebAssembly.Memory({initial:l,maximum:l}).buffer}else throw u}let s=0;for(;;){let{done:u,value:l}=await n.read();if(u)break;let d=l.byteLength;new Uint8Array(a,s,d).set(l),s+=d}return new Uint8Array(a,0,i)}}else return e instanceof Blob?new Uint8Array(await e.arrayBuffer()):e instanceof Uint8Array?e:new Uint8Array(e)}}),As,Os,Rs,Ms,Nn,Bs,ue,rt=P(()=>{"use strict";J(),As=["V","I","W","E","F"],Os=(e,t)=>{console.log(`[${As[e]},${new Date().toISOString()}]${t}`)},Nn=(e,t)=>{Rs=e,Ms=t},Bs=(e,t)=>{let r=Nr(e),i=Nr(Rs);r>=i&&Os(r,typeof t=="function"?t():t)},ue=(...e)=>{Ms&&Bs(...e)}}),Ns,Bt,z,Dr,Sd,kd,Id,ie=P(()=>{"use strict";Ns=class{static calcMatMulShape(e,t){return e[1]!==t[0]?void 0:[e[0],t[1]]}},Bt=class{static calcShape(e,t,r=!1){let i=e.length,n=t.length;if(i===0)return t;if(n===0)return e;let a=Math.max(e.length,t.length),s=new Array(a);if(r){if(i<2||n<2)return;let u=Ns.calcMatMulShape([e[i-2],e[i-1]],[t[n-2],t[n-1]]);if(u===void 0)return;[s[a-2],s[a-1]]=u}for(let u=r?3:1;u<=a;u++){let l=i-u<0?1:e[i-u],d=n-u<0?1:t[n-u];if(l!==d&&l>1&&d>1)return;let f=Math.max(l,d);if(l&&d)s[a-u]=Math.max(l,d);else{if(f>1)return;s[a-u]=0}}return s}static isValidBroadcast(e,t){let r=e.length,i=t.length;if(r>i)return!1;for(let n=1;n<=r;n++)if(e[r-n]!==1&&e[r-n]!==t[i-n])return!1;return!0}},z=class Or{static size(t){return Or.getSizeFromDimensionRange(t,0,t.length)}static convertShape(t,r=4){let i=t.length;if(i===0)return[];let n=new Array(i),a=i-1;for(;a>=0;){if(t[a]%r===0){n[a]=t[a]/r;break}if(r%t[a]!==0)throw new Error("cannot convert shape");n[a]=1,r/=t[a],a--}for(a--;a>=0;a--)n[a]=t[a];return n}static sizeFromDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeFromDimension as Tensor has ${t.length} dimensions.`);return Or.getSizeFromDimensionRange(t,r,t.length)}static sizeToDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeToDimension as Tensor has ${t.length} dimensions.`);return Or.getSizeFromDimensionRange(t,0,r)}static getSizeFromDimensionRange(t,r,i){let n=1;for(let a=r;a<i;a++){if(t[a]<0)throw new Error("cannot get valid size from specified dimension range. Most likely the range contains negative values in them.");n*=Number(t[a])}return n}static computeStrides(t){let r=t.length;if(r===0)return[];if(r===1)return[1];let i=new Array(r);i[r-1]=1,i[r-2]=t[r-1];for(let n=r-3;n>=0;--n)i[n]=i[n+1]*t[n+1];return i}static normalizeAxis(t,r){if(t<-r&&t>=r)throw new Error("unsupported axis for this operation.");return t<0?t+r:t}static normalizeAxes(t,r){return t.map(i=>this.normalizeAxis(i,r??t.length))}static sortBasedOnPerm(t,r){return r?r.map(i=>t[i]):t.slice().reverse()}static padShape(t,r){let i=t.length;return t.map((n,a)=>n+r[a]+r[a+i])}static areEqual(t,r){return t.length!==r.length?!1:t.every((i,n)=>i===r[n])}},Dr=class er{static adjustPoolAttributes(t,r,i,n,a,s){if(!t&&i.length!==r.length-2)throw new Error("length of specified kernel shapes should be 2 less than length of input dimensions");if(t)for(let u=0;u<r.length-2;u++)u>=i.length?i.push(r[u+2]):i[u]=r[u+2];for(let u=0;u<i.length;u++)if(u<n.length){if(n[u]<0)throw new Error("strides should be greater than or equal to 1")}else n.push(1);for(let u=0;u<i.length;u++)if(u<a.length){if(a[u]<0)throw new Error("dilations should be greater than or equal to 1")}else a.push(1);for(let u=0;u<i.length*2;u++)if(u<s.length){if(s[u]<0)throw new Error("pad should be greater than or equal to 1")}else s.push(0);for(let u=0;u<i.length;u++){if(i[u]<=0)throw new Error("kernel shapes need to be greater than 0");if(s[u]>=i[u]||s[u+i.length]>=i[u])throw new Error("pads should be smaller than kernel")}}static adjustPadsBasedOnAutoPad(t,r,i,n,a,s,u){if(u){if(a.length!==2*(t.length-2))throw new Error("length of pads should be twice the length of data dimensions");if(r.length!==t.length-2)throw new Error("length of strides should be the length of data dimensions");if(n.length!==t.length-2)throw new Error("length of kernel shapes should be the length of data dimensions");for(let l=0;l<t.length-2;l++)er.adjustPadAndReturnShape(t[l+(s?1:2)],r[l],i[l],n[l],a,l,l+t.length-2,u)}}static computePoolOutputShape(t,r,i,n,a,s,u){if(r.length<=0)throw new Error("input shape must be of size greater than 0");let l=[r[0],r[1]];return er.computeShapeHelper(t,r,l,i,n,a,s,u),l}static computeConvOutputShape(t,r,i,n,a,s,u){if(t.length<=0||r.length<=0)throw new Error("invalid input tensor dims or invalid filter tensor dims");let l=[t[0],r[0]];return er.computeShapeHelper(!1,t,l,i,n,a,s,u),l}static computeShapeHelper(t,r,i,n,a,s,u,l){if(t)for(let d=0;d<r.length-2;d++)i.push(1);else for(let d=0;d<r.length-2;d++)i.push(er.adjustPadAndReturnShape(r[d+2],n[d],a[d],s[d],u,d,d+r.length-2,l))}static adjustPadAndReturnShape(t,r,i,n,a,s,u,l){let d=i*(n-1)+1;if(l&&l!=="NOTSET")switch(l){case"VALID":return a[s]=0,a[u]=0,Math.floor((t-d)/r+1);case"SAME_LOWER":case"SAME_UPPER":if(i!==1)throw new Error("Dilation not supported for SAME_UPPER or SAME_LOWER");{let f=((t+r-1)/r-1)*r+n-t;return a[s]=Math.floor(l==="SAME_LOWER"?(f+1)/2:f/2),a[u]=f-a[s],Math.floor((t+f-n)/r+1)}default:throw new Error("Unsupported AutoPad type")}else return Math.floor((t+a[s]+a[u]-d)/r+1)}},Sd=class{static getShapeOfGemmResult(e,t,r,i,n){if(e.length!==2||r.length!==2)throw new Error("shape need to be of size 2");let a,s,u;t?(a=e[1],s=e[0]):(a=e[0],s=e[1]);let l=-1;if(i?(u=r[0],l=1):(u=r[1],l=0),r[l]!==s)throw new Error("dimension mismatch");if(a<=0||u<=0||s<=0)throw new Error("invalid shape specified");if(n&&!Bt.isValidBroadcast(n,[a,u]))throw new Error("gemm: invalid bias shape for broadcast");return[a,u,s]}},kd=-34028234663852886e22,Id=34028234663852886e22}),Dn,Ed=P(()=>{"use strict";J(),Dn=(e,t)=>new(On(t))(e)}),cn,xi,Ds,Ti,Ps,Si,ki,Ii,Ls,Cd,qm=P(()=>{"use strict";rt(),cn=(e,t=!0)=>{if(e.byteLength%8!==0)throw new Error("Invalid Uint8Array length - must be a multiple of 8 (BigInt).");let r=e.byteLength/8,i=new BigInt64Array(e.buffer,e.byteOffset,r),n=new Int32Array(r);for(let a=0;a<r;a++){let s=i[a];if(s>2147483647n||s<-2147483648n)throw new Error(`Overflow occurred when converting BigInt to Int32 at index ${a}: ${s}`);n[a]=Number(s)}return t?new Uint8Array(n.buffer):n},xi=(e,t=!0)=>{if(e.byteLength%4!==0)throw new Error("Invalid Uint8Array length - must be a multiple of 4 (Int32).");let r=e.byteLength/4,i=new Int32Array(e.buffer,e.byteOffset,r),n=BigInt64Array.from(i,BigInt);return t?new Uint8Array(n.buffer):n},Ds=1,Ti=()=>Ds++,Ps=new Map([["float32",32],["float16",16],["int32",32],["uint32",32],["int64",64],["uint64",64],["int8",8],["uint8",8],["int4",4],["uint4",4]]),Si=(e,t)=>{let r=Ps.get(e);if(!r)throw new Error("Unsupported data type.");return t.length>0?Math.ceil(t.reduce((i,n)=>i*n)*r/8):0},ki=class{constructor(e){this.shouldConvertInt64toInt32=!1,this.isInt64ToInt32Converted=!1;let{sessionId:t,context:r,tensor:i,dataType:n,shape:a,shouldConvertInt64toInt32:s=!1}=e;this.sessionId=t,this.mlContext=r,this.mlTensor=i,this.dataType=n,this.tensorShape=a,this.shouldConvertInt64toInt32=s}get tensor(){return this.mlTensor}get type(){return this.dataType}get shape(){return this.tensorShape}get byteLength(){return Si(this.dataType,this.tensorShape)}destroy(){ue("verbose",()=>"[WebNN] TensorWrapper.destroy"),this.mlTensor.destroy()}write(e){this.mlContext.writeTensor(this.mlTensor,e)}async read(e,t){if(e){let r=await this.mlContext.readTensor(this.mlTensor),i=xi(new Uint8Array(r));if(t){(t instanceof ArrayBuffer?new Uint8Array(t):new Uint8Array(t.buffer,t.byteOffset,t.byteLength)).set(i);return}else return i.buffer}else return t?this.mlContext.readTensor(this.mlTensor,t):this.mlContext.readTensor(this.mlTensor)}canReuseTensor(e,t,r){return this.mlContext===e&&this.dataType===t&&this.tensorShape.length===r.length&&this.tensorShape.every((i,n)=>i===r[n])}setIsInt64ToInt32Converted(e){this.isInt64ToInt32Converted=e}},Ii=class{constructor(e,t){this.tensorManager=e,this.wrapper=t}get tensorWrapper(){return this.wrapper}releaseTensor(){this.tensorWrapper&&(this.tensorManager.releaseTensor(this.tensorWrapper),this.wrapper=void 0)}async ensureTensor(e,t,r,i){let n=t,a=this.tensorManager.getMLContext(e),s=n==="int64"&&!a.opSupportLimits().input.dataTypes.includes("int64");if(s&&(n="int32",ue("verbose",()=>"[WebNN] TensorIdTracker.ensureTensor: convert dataType from int64 to int32")),this.wrapper){if(this.wrapper.canReuseTensor(a,n,r))return this.wrapper.tensor;if(i){if(this.wrapper.byteLength!==Si(n,r))throw new Error("Unable to copy data to tensor with different size.");this.activeUpload=new Uint8Array(await this.wrapper.read())}this.tensorManager.releaseTensor(this.wrapper)}let u=typeof MLTensorUsage>"u"?void 0:MLTensorUsage.READ|MLTensorUsage.WRITE;return this.wrapper=await this.tensorManager.getCachedTensor(e,n,r,u,!0,!0,s),i&&this.activeUpload&&(this.wrapper.write(this.activeUpload),this.activeUpload=void 0),this.wrapper.tensor}upload(e){let t=e;if(this.wrapper)if(this.wrapper.shouldConvertInt64toInt32&&(t=cn(e,!0),this.wrapper.setIsInt64ToInt32Converted(!0)),t.byteLength===this.wrapper.byteLength){this.wrapper.write(t);return}else ue("verbose",()=>"Data size does not match tensor size. Releasing tensor."),this.releaseTensor();this.activeUpload?this.activeUpload.set(t):this.activeUpload=new Uint8Array(t)}async download(e){if(this.activeUpload){let t=this.wrapper?.isInt64ToInt32Converted?xi(this.activeUpload):this.activeUpload;if(e){e instanceof ArrayBuffer?new Uint8Array(e).set(t):new Uint8Array(e.buffer,e.byteOffset,e.byteLength).set(t);return}else return t.buffer}if(!this.wrapper)throw new Error("Tensor has not been created.");return e?this.wrapper.read(this.wrapper?.shouldConvertInt64toInt32,e):this.wrapper.read(this.wrapper?.shouldConvertInt64toInt32)}},Ls=class{constructor(e){this.backend=e,this.tensorTrackersById=new Map,this.freeTensors=[],this.externalTensors=new Set}getMLContext(e){let t=this.backend.getMLContext(e);if(!t)throw new Error("MLContext not found for session.");return t}reserveTensorId(){let e=Ti();return this.tensorTrackersById.set(e,new Ii(this)),e}releaseTensorId(e){let t=this.tensorTrackersById.get(e);t&&(this.tensorTrackersById.delete(e),t.tensorWrapper&&this.releaseTensor(t.tensorWrapper))}async ensureTensor(e,t,r,i,n){ue("verbose",()=>`[WebNN] TensorManager.ensureTensor {tensorId: ${t}, dataType: ${r}, shape: ${i}, copyOld: ${n}}`);let a=this.tensorTrackersById.get(t);if(!a)throw new Error("Tensor not found.");return a.ensureTensor(e,r,i,n)}upload(e,t){let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");r.upload(t)}async download(e,t){ue("verbose",()=>`[WebNN] TensorManager.download {tensorId: ${e}, dstBuffer: ${t?.byteLength}}`);let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");return r.download(t)}releaseTensorsForSession(e){for(let t of this.freeTensors)t.sessionId===e&&t.destroy();this.freeTensors=this.freeTensors.filter(t=>t.sessionId!==e)}registerTensor(e,t,r,i){let n=this.getMLContext(e),a=Ti(),s=new ki({sessionId:e,context:n,tensor:t,dataType:r,shape:i});return this.tensorTrackersById.set(a,new Ii(this,s)),this.externalTensors.add(s),a}async getCachedTensor(e,t,r,i,n,a,s=!1){let u=this.getMLContext(e);for(let[d,f]of this.freeTensors.entries())if(f.canReuseTensor(u,t,r)){ue("verbose",()=>`[WebNN] Reusing tensor {dataType: ${t}, shape: ${r}}`);let c=this.freeTensors.splice(d,1)[0];return c.sessionId=e,c}ue("verbose",()=>`[WebNN] MLContext.createTensor {dataType: ${t}, shape: ${r}}`);let l=await u.createTensor({dataType:t,shape:r,dimensions:r,usage:i,writable:n,readable:a});return new ki({sessionId:e,context:u,tensor:l,dataType:t,shape:r,shouldConvertInt64toInt32:s})}releaseTensor(e){this.externalTensors.has(e)&&this.externalTensors.delete(e),this.freeTensors.push(e)}},Cd=(...e)=>new Ls(...e)}),$r,Us,zd,Fm=P(()=>{"use strict";J(),St(),Ed(),qm(),rt(),$r=new Map([[1,"float32"],[10,"float16"],[6,"int32"],[12,"uint32"],[7,"int64"],[13,"uint64"],[22,"int4"],[21,"uint4"],[3,"int8"],[2,"uint8"],[9,"uint8"]]),Us=(e,t)=>{if(e===t)return!0;if(e===void 0||t===void 0)return!1;let r=Object.keys(e).sort(),i=Object.keys(t).sort();return r.length===i.length&&r.every((n,a)=>n===i[a]&&e[n]===t[n])},zd=class{constructor(e){this.tensorManager=Cd(this),this.mlContextBySessionId=new Map,this.sessionIdsByMLContext=new Map,this.mlContextCache=[],this.sessionGraphInputs=new Map,this.temporaryGraphInputs=[],this.temporarySessionTensorIds=new Map,Nn(e.logLevel,!!e.debug)}get currentSessionId(){if(this.activeSessionId===void 0)throw new Error("No active session");return this.activeSessionId}onRunStart(e){ue("verbose",()=>`[WebNN] onRunStart {sessionId: ${e}}`),this.activeSessionId=e}onRunEnd(e){ue("verbose",()=>`[WebNN] onRunEnd {sessionId: ${e}}`);let t=this.temporarySessionTensorIds.get(e);if(t){for(let r of t)ue("verbose",()=>`[WebNN] releasing temporary tensor {tensorId: ${r}}`),this.tensorManager.releaseTensorId(r);this.temporarySessionTensorIds.delete(e),this.activeSessionId=void 0}}async createMLContext(e){if(e instanceof GPUDevice){let r=this.mlContextCache.findIndex(i=>i.gpuDevice===e);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext(e);return this.mlContextCache.push({gpuDevice:e,mlContext:i}),i}}else if(e===void 0){let r=this.mlContextCache.findIndex(i=>i.options===void 0&&i.gpuDevice===void 0);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext();return this.mlContextCache.push({mlContext:i}),i}}let t=this.mlContextCache.findIndex(r=>Us(r.options,e));if(t!==-1)return this.mlContextCache[t].mlContext;{let r=await navigator.ml.createContext(e);return this.mlContextCache.push({options:e,mlContext:r}),r}}registerMLContext(e,t){this.mlContextBySessionId.set(e,t);let r=this.sessionIdsByMLContext.get(t);r||(r=new Set,this.sessionIdsByMLContext.set(t,r)),r.add(e),this.temporaryGraphInputs.length>0&&(this.sessionGraphInputs.set(e,this.temporaryGraphInputs),this.temporaryGraphInputs=[])}onReleaseSession(e){this.sessionGraphInputs.delete(e);let t=this.mlContextBySessionId.get(e);if(!t)return;this.tensorManager.releaseTensorsForSession(e),this.mlContextBySessionId.delete(e);let r=this.sessionIdsByMLContext.get(t);if(r.delete(e),r.size===0){this.sessionIdsByMLContext.delete(t);let i=this.mlContextCache.findIndex(n=>n.mlContext===t);i!==-1&&this.mlContextCache.splice(i,1)}}getMLContext(e){return this.mlContextBySessionId.get(e)}reserveTensorId(){return this.tensorManager.reserveTensorId()}releaseTensorId(e){ue("verbose",()=>`[WebNN] releaseTensorId {tensorId: ${e}}`),this.tensorManager.releaseTensorId(e)}async ensureTensor(e,t,r,i,n){let a=$r.get(r);if(!a)throw new Error(`Unsupported ONNX data type: ${r}`);return this.tensorManager.ensureTensor(e??this.currentSessionId,t,a,i,n)}async createTemporaryTensor(e,t,r){ue("verbose",()=>`[WebNN] createTemporaryTensor {onnxDataType: ${t}, shape: ${r}}`);let i=$r.get(t);if(!i)throw new Error(`Unsupported ONNX data type: ${t}`);let n=this.tensorManager.reserveTensorId();await this.tensorManager.ensureTensor(e,n,i,r,!1);let a=this.temporarySessionTensorIds.get(e);return a?a.push(n):this.temporarySessionTensorIds.set(e,[n]),n}uploadTensor(e,t){if(!ge().shouldTransferToMLTensor)throw new Error("Trying to upload to a MLTensor while shouldTransferToMLTensor is false");ue("verbose",()=>`[WebNN] uploadTensor {tensorId: ${e}, data: ${t.byteLength}}`),this.tensorManager.upload(e,t)}async downloadTensor(e,t){return this.tensorManager.download(e,t)}createMLTensorDownloader(e,t){return async()=>{let r=await this.tensorManager.download(e);return Dn(r,t)}}registerMLTensor(e,t,r,i){let n=$r.get(r);if(!n)throw new Error(`Unsupported ONNX data type: ${r}`);let a=this.tensorManager.registerTensor(e,t,n,i);return ue("verbose",()=>`[WebNN] registerMLTensor {tensor: ${t}, dataType: ${n}, dimensions: ${i}} -> {tensorId: ${a}}`),a}registerMLConstant(e,t,r,i,n,a,s=!1){if(!a)throw new Error("External mounted files are not available.");let u=e;e.startsWith("./")&&(u=e.substring(2));let l=a.get(u);if(!l)throw new Error(`File with name ${u} not found in preloaded files.`);if(t+r>l.byteLength)throw new Error("Out of bounds: data offset and length exceed the external file data size.");let d=l.slice(t,t+r).buffer,f;switch(n.dataType){case"float32":f=new Float32Array(d);break;case"float16":f=typeof Float16Array<"u"&&Float16Array.from?new Float16Array(d):new Uint16Array(d);break;case"int32":f=new Int32Array(d);break;case"uint32":f=new Uint32Array(d);break;case"int64":s?(f=cn(new Uint8Array(d),!1),n.dataType="int32"):f=new BigInt64Array(d);break;case"uint64":f=new BigUint64Array(d);break;case"int8":f=new Int8Array(d);break;case"int4":case"uint4":case"uint8":f=new Uint8Array(d);break;default:throw new Error(`Unsupported data type: ${n.dataType} in creating WebNN Constant from external data.`)}return ue("verbose",()=>`[WebNN] registerMLConstant {dataType: ${n.dataType}, shape: ${n.shape}}} ${s?"(Note: it was int64 data type and registered to int32 as workaround)":""}`),i.constant(n,f)}registerGraphInput(e){this.temporaryGraphInputs.push(e)}isGraphInput(e,t){let r=this.sessionGraphInputs.get(e);return r?r.includes(t):!1}isInt64Supported(e){return!!this.mlContextBySessionId.get(e)?.opSupportLimits().input.dataTypes.includes("int64")}flush(){}}}),Pn=P(()=>{"use strict"}),Ei,vr,xr,Ws,qs,Ci,fn,Fs,Ad,jm=P(()=>{"use strict";rt(),Pn(),Ei=new Map([[64,250],[128,200],[256,200],[512,200],[2048,230],[4096,200],[8192,50],[16384,50],[32768,50],[65536,50],[131072,50],[262144,50],[524288,50],[1048576,50],[2097152,30],[4194304,20],[8388608,10],[12582912,10],[16777216,10],[26214400,15],[33554432,22],[44236800,2],[58982400,6],[67108864,6],[134217728,6],[167772160,6]]),vr=[],xr=e=>Math.ceil(Number(e)/16)*16,Ws=e=>{for(let t=0;t<vr.length;t++){let r=vr[t];if(e<=r)return r}return Math.ceil(e/16)*16},qs=1,Ci=()=>qs++,fn=async(e,t,r,i)=>{let n=xr(r),a=e.device.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{let s=e.getCommandEncoder();e.endComputePass(),s.copyBufferToBuffer(t,0,a,0,n),e.flush(),await a.mapAsync(GPUMapMode.READ);let u=a.getMappedRange();if(i){let l=i();return l.set(new Uint8Array(u,0,r)),l}else return new Uint8Array(u.slice(0,r))}finally{a.destroy()}},Fs=class{constructor(e){this.backend=e,this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.buffersPending=[],this.capturedPendingBuffers=new Map;for(let[t]of Ei)vr.push(t),this.freeBuffers.set(t,[]),this.freeUniformBuffers.set(t,[]);this.sessionCount=0}upload(e,t){let r=t.buffer,i=t.byteOffset,n=t.byteLength,a=xr(n),s=this.storageCache.get(e);if(!s)throw new Error("gpu data for uploading does not exist");if(Number(s.originalSize)!==n)throw new Error(`inconsistent data size. gpu data size=${s.originalSize}, data size=${n}`);let u=this.backend.device.createBuffer({mappedAtCreation:!0,size:a,usage:GPUBufferUsage.MAP_WRITE|GPUBufferUsage.COPY_SRC}),l=u.getMappedRange();new Uint8Array(l).set(new Uint8Array(r,i,n)),u.unmap();let d=this.backend.device.createCommandEncoder();d.copyBufferToBuffer(u,0,s.gpuData.buffer,0,a),this.backend.device.queue.submit([d.finish()]),u.destroy(),ue("verbose",()=>`[WebGPU] GpuDataManager.upload(id=${e})`)}memcpy(e,t){let r=this.storageCache.get(e);if(!r)throw new Error("source gpu data for memcpy does not exist");let i=this.storageCache.get(t);if(!i)throw new Error("destination gpu data for memcpy does not exist");if(r.originalSize!==i.originalSize)throw new Error("inconsistent source and destination gpu data size");let n=xr(r.originalSize),a=this.backend.getCommandEncoder();this.backend.endComputePass(),a.copyBufferToBuffer(r.gpuData.buffer,0,i.gpuData.buffer,0,n)}registerExternalBuffer(e,t,r){let i;if(r){if(i=r[0],e===r[1])return ue("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, buffer is the same, skip.`),i;if(this.backend.capturedCommandList.has(this.backend.currentSessionId))throw new Error(`Registering a different external buffer under graph capture mode is not supported yet.
             Please use the previous external buffer!`)}else i=Ci();return this.storageCache.set(i,{gpuData:{id:i,type:0,buffer:e},originalSize:t}),ue("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, registered.`),i}unregisterExternalBuffer(e){e!==void 0&&(this.storageCache.delete(e),ue("verbose",()=>`[WebGPU] GpuDataManager.unregisterExternalBuffer() => id=${e}`))}create(e,t=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST){let r=Ws(e),i,n=(t&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE,a=(t&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM;if(n||a){let u=(n?this.freeBuffers:this.freeUniformBuffers).get(r);u?u.length>0?i=u.pop():i=this.backend.device.createBuffer({size:r,usage:t}):i=this.backend.device.createBuffer({size:r,usage:t})}else i=this.backend.device.createBuffer({size:r,usage:t});let s={id:Ci(),type:0,buffer:i};return this.storageCache.set(s.id,{gpuData:s,originalSize:Number(e)}),ue("verbose",()=>`[WebGPU] GpuDataManager.create(size=${e}) => id=${s.id}`),s}get(e){return this.storageCache.get(e)?.gpuData}release(e){let t=typeof e=="bigint"?Number(e):e,r=this.storageCache.get(t);if(!r){if(this.storageCache.size===0)return 0;throw new Error("releasing data does not exist")}return ue("verbose",()=>`[WebGPU] GpuDataManager.release(id=${t}), gpuDataId=${r.gpuData.id}`),this.storageCache.delete(t),this.buffersPending.push(r.gpuData.buffer),r.originalSize}async download(e,t){let r=this.storageCache.get(Number(e));if(!r)throw new Error("data does not exist");await fn(this.backend,r.gpuData.buffer,r.originalSize,t)}refreshPendingBuffers(){if(this.buffersPending.length!==0)if(this.backend.sessionStatus==="default"){for(let e of this.buffersPending){let t=Ei.get(e.size);if((e.usage&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE){let r=this.freeBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else if((e.usage&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM){let r=this.freeUniformBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else e.destroy()}this.buffersPending=[]}else{let e=this.capturedPendingBuffers.get(this.backend.currentSessionId);e||(e=[],this.capturedPendingBuffers.set(this.backend.currentSessionId,e));for(let t of this.buffersPending)e.push(t);this.buffersPending=[]}}dispose(){this.freeBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.freeUniformBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache.forEach(e=>{e.gpuData.buffer.destroy()}),this.capturedPendingBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.capturedPendingBuffers=new Map}onCreateSession(){this.sessionCount+=1}onReleaseSession(e){let t=this.capturedPendingBuffers.get(e);t&&(t.forEach(r=>{r.destroy()}),this.capturedPendingBuffers.delete(e)),this.sessionCount-=1,this.sessionCount===0&&(ue("warning",()=>"[WebGPU] Clearing webgpu buffer cache"),this.storageCache.forEach(r=>{r.gpuData.buffer.destroy()}),this.storageCache=new Map)}},Ad=(...e)=>new Fs(...e)}),js,pe,we=P(()=>{"use strict";js=class{constructor(e){Object.assign(this,e)}get cacheKey(){return this.key||(this.key=Object.getOwnPropertyNames(this).sort().map(e=>`${this[e]}`).join(";")),this.key}},pe=e=>new js(e)}),Nt,Tr,xe,ke,K,_e,hn,Mt,ct,V,Ht,M,j,Od,Ln,Vs,Rd,ae=P(()=>{"use strict";J(),ie(),Nt=64,Tr=(e,t)=>{if(t===3)throw new Error("vec3 has same alignment as vec4, use vec4 instead");switch(Number(e)){case 10:return t>1?`vec${t}<f16>`:"f16";case 1:return t>1?`vec${t}<f32>`:"f32";case 6:return t>1?`vec${t}<i32>`:"i32";case 12:return t>1?`vec${t}<u32>`:"u32";case 7:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","i32"];case 13:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","u32"];case 9:if(t!==4)throw new Error("bool must be vec4");return["u32","vec4<bool>"];case 22:return"i32";case 21:return"u32";default:throw new Error(`Unknown data type: ${e}`)}},xe=(e,t=1)=>{let r=Tr(e,t);return typeof r=="string"?r:r[0]},ke=(e,t=1)=>{let r=Tr(e,t);return typeof r=="string"?r:r[1]},K=(...e)=>{let t=[];return e.forEach(r=>{r.length!==0&&t.push({type:12,data:r},{type:12,data:z.computeStrides(r)})}),t},_e=e=>e%4===0?4:e%2===0?2:1,hn=(e="f32",t,r="0")=>!t||t===1?`${e}(${r})`:`vec${t}<${e}>(${r})`,Mt=(e,t,r)=>e==="f32"?r:t===1?`f32(${r})`:`vec${t}<f32>(${r})`,ct=(e,t)=>t===4?`(${e}.x + ${e}.y + ${e}.z + ${e}.w)`:t===2?`(${e}.x + ${e}.y)`:t===3?`(${e}.x + ${e}.y + ${e}.z)`:e,V=(e,t,r,i)=>e.startsWith("uniforms.")&&r>4?typeof t=="string"?i==="f16"?`${e}[(${t}) / 8][(${t}) % 8 / 4][(${t}) % 8 % 4]`:`${e}[(${t}) / 4][(${t}) % 4]`:i==="f16"?`${e}[${Math.floor(t/8)}][${Math.floor(t%8/4)}][${t%8%4}]`:`${e}[${Math.floor(t/4)}][${t%4}]`:r>1?`${e}[${t}]`:e,Ht=(e,t,r,i,n)=>{let a=typeof r=="number",s=a?r:r.length,u=[...new Array(s).keys()],l=s<2?"u32":s<=4?`vec${s}<u32>`:`array<u32, ${s}>`,d=Tr(t,n),f=typeof d=="string"?d:d[1],c=typeof d=="string"?d:d[0],h={indices:l,value:f,storage:c,tensor:t},y=B=>typeof B=="string"?B:`${B}u`,g={offsetToIndices:!1,indicesToOffset:!1,broadcastedIndicesToOffset:!1,set:!1,setByIndices:!1,get:!1,getByIndices:!1},w=a?"uniforms.":"",x=`${w}${e}_shape`,$=`${w}${e}_strides`,_="";for(let B=0;B<s-1;B++)_+=`
    let dim${B} = current / ${V($,B,s)};
    let rest${B} = current % ${V($,B,s)};
    indices[${B}] = dim${B};
    current = rest${B};
    `;_+=`indices[${s-1}] = current;`;let T=s<2?"":`
  fn o2i_${e}(offset: u32) -> ${h.indices} {
    var indices: ${h.indices};
    var current = offset;
    ${_}
    return indices;
  }`,S=B=>(g.offsetToIndices=!0,s<2?B:`o2i_${e}(${B})`),k=[];if(s>=2)for(let B=s-1;B>=0;B--)k.push(`${V($,B,s)} * (indices[${B}])`);let E=s<2?"":`
  fn i2o_${e}(indices: ${h.indices}) -> u32 {
    return ${k.join("+")};
  }`,C=B=>(g.indicesToOffset=!0,s<2?B:`i2o_${e}(${B})`),O=(...B)=>s===0?"0u":`${h.indices}(${B.map(y).join(",")})`,N=(B,W)=>s<2?`${B}`:`${V(B,W,s)}`,F=(B,W,te)=>s<2?`${B}=${te};`:`${V(B,W,s)}=${te};`,X={},G=(B,W)=>{g.broadcastedIndicesToOffset=!0;let te=`${W.name}broadcastedIndicesTo${e}Offset`;if(te in X)return`${te}(${B})`;let A=[];for(let ne=s-1;ne>=0;ne--){let De=W.indicesGet("outputIndices",ne+W.rank-s);A.push(`${N($,ne)} * (${De} % ${N(x,ne)})`)}return X[te]=`fn ${te}(outputIndices: ${W.type.indices}) -> u32 {
             return ${A.length>0?A.join("+"):"0u"};
           }`,`${te}(${B})`},L=(B,W)=>(()=>{if(h.storage===h.value)return`${e}[${B}]=${W};`;if(h.storage==="vec2<u32>"&&h.value==="i32")return`${e}[${B}]=vec2<u32>(u32(${W}), select(0u, 0xFFFFFFFFu, ${W} < 0));`;if(h.storage==="vec2<u32>"&&h.value==="u32")return`${e}[${B}]=vec2<u32>(u32(${W}), 0u);`;if(h.storage==="u32"&&h.value==="vec4<bool>")return`${e}[${B}]=dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(${W}));`;throw new Error(`not supported combination of storage type ${h.storage} and value type ${h.value} yet`)})(),ee=B=>(()=>{if(h.storage===h.value)return`${e}[${B}]`;if(h.storage==="vec2<u32>"&&h.value==="i32")return`i32(${e}[${B}].x)`;if(h.storage==="vec2<u32>"&&h.value==="u32")return`u32(${e}[${B}].x)`;if(h.storage==="u32"&&h.value==="vec4<bool>")return`vec4<bool>(bool(${e}[${B}] & 0xFFu), bool(${e}[${B}] & 0xFF00u), bool(${e}[${B}] & 0xFF0000u), bool(${e}[${B}] & 0xFF000000u))`;throw new Error(`not supported combination of storage type ${h.storage} and value type ${h.value} yet`)})(),oe=s<2?"":`
  fn get_${e}ByIndices(indices: ${h.indices}) -> ${f} {
    return ${ee(`i2o_${e}(indices)`)};
  }`,q=s<2?"":(()=>{let B=u.map(te=>`d${te}: u32`).join(", "),W=u.map(te=>`d${te}`).join(", ");return`
  fn get_${e}(${B}) -> ${f} {
    return get_${e}ByIndices(${O(W)});
  }`})(),Y=(...B)=>{if(B.length!==s)throw new Error(`indices length must be ${s}`);let W=B.map(y).join(",");return s===0?ee("0u"):s===1?ee(W[0]):(g.get=!0,g.getByIndices=!0,g.indicesToOffset=!0,`get_${e}(${W})`)},re=B=>s<2?ee(B):(g.getByIndices=!0,g.indicesToOffset=!0,`get_${e}ByIndices(${B})`),Q=s<2?"":`
  fn set_${e}ByIndices(indices: ${h.indices}, value: ${f}) {
    ${L(`i2o_${e}(indices)`,"value")}
  }`,fe=s<2?"":(()=>{let B=u.map(te=>`d${te}: u32`).join(", "),W=u.map(te=>`d${te}`).join(", ");return`
  fn set_${e}(${B}, value: ${f}) {
    set_${e}ByIndices(${O(W)}, value);
  }`})();return{impl:()=>{let B=[],W=!1;return g.offsetToIndices&&(B.push(T),W=!0),g.indicesToOffset&&(B.push(E),W=!0),g.broadcastedIndicesToOffset&&(Object.values(X).forEach(te=>B.push(te)),W=!0),g.set&&(B.push(fe),W=!0),g.setByIndices&&(B.push(Q),W=!0),g.get&&(B.push(q),W=!0),g.getByIndices&&(B.push(oe),W=!0),!a&&W&&B.unshift(`const ${x} = ${h.indices}(${r.join(",")});`,`const ${$} = ${h.indices}(${z.computeStrides(r).join(",")});`),B.join(`
`)},type:h,offsetToIndices:S,indicesToOffset:C,broadcastedIndicesToOffset:G,indices:O,indicesGet:N,indicesSet:F,set:(...B)=>{if(B.length!==s+1)throw new Error(`indices length must be ${s}`);let W=B[s];if(typeof W!="string")throw new Error("value must be string");let te=B.slice(0,s).map(y).join(",");return s===0?L("0u",W):s===1?L(te[0],W):(g.set=!0,g.setByIndices=!0,g.indicesToOffset=!0,`set_${e}(${te}, ${W})`)},setByOffset:L,setByIndices:(B,W)=>s<2?L(B,W):(g.setByIndices=!0,g.indicesToOffset=!0,`set_${e}ByIndices(${B}, ${W});`),get:Y,getByOffset:ee,getByIndices:re,usage:i,name:e,strides:$,shape:x,rank:s}},M=(e,t,r,i=1)=>Ht(e,t,r,"input",i),j=(e,t,r,i=1)=>Ht(e,t,r,"output",i),Od=(e,t,r)=>Ht(e,t,r,"atomicOutput",1),Ln=(e,t,r,i=1)=>Ht(e,t,r,"internal",i),Vs=class{constructor(e,t){this.normalizedDispatchGroup=e,this.limits=t,this.internalVariables=[],this.variables=[],this.uniforms=[],this.variableIndex=0}guardAgainstOutOfBoundsWorkgroupSizes(e){return`if (global_idx >= ${typeof e=="number"?`${e}u`:e}) { return; }`}mainStart(e=Nt){let t=typeof e=="number"?e:e[0],r=typeof e=="number"?1:e[1],i=typeof e=="number"?1:e[2];if(t>this.limits.maxComputeWorkgroupSizeX||r>this.limits.maxComputeWorkgroupSizeY||i>this.limits.maxComputeWorkgroupSizeZ)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup size [${this.limits.maxComputeWorkgroupSizeX}, ${this.limits.maxComputeWorkgroupSizeY}, ${this.limits.maxComputeWorkgroupSizeZ}].`);if(t*r*i>this.limits.maxComputeInvocationsPerWorkgroup)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup invocations ${this.limits.maxComputeInvocationsPerWorkgroup}.`);let n=this.normalizedDispatchGroup[1]===1&&this.normalizedDispatchGroup[2]===1,a=n?`@builtin(global_invocation_id) global_id : vec3<u32>,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(local_invocation_id) local_id : vec3<u32>`:`@builtin(global_invocation_id) global_id : vec3<u32>,
                                             @builtin(local_invocation_id) local_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(num_workgroups) num_workgroups : vec3<u32>`,s=n?`let global_idx = global_id.x;
         let workgroup_index = workgroup_id.x;`:`let workgroup_index = workgroup_id.z * num_workgroups[0] * num_workgroups[1] +
             workgroup_id.y * num_workgroups[0] + workgroup_id.x;
         let global_idx = workgroup_index * ${t*r*i}u + local_idx;`;return`@compute @workgroup_size(${t}, ${r}, ${i})
  fn main(${a}) {
    ${s}
  `}appendVariableUniforms(e){e.rank!==0&&(e.shape.startsWith("uniforms.")&&this.uniforms.push({name:e.shape.replace("uniforms.",""),type:"u32",length:e.rank}),e.strides.startsWith("uniforms.")&&this.uniforms.push({name:e.strides.replace("uniforms.",""),type:"u32",length:e.rank}))}declareVariable(e,t){if(e.usage==="internal")throw new Error("cannot use internal variable with declareVariable(). use registerInternalVariables() instead.");this.variables.push(e),this.appendVariableUniforms(e);let r=e.usage==="input"?"read":"read_write",i=e.usage==="atomicOutput"?"atomic<i32>":e.type.storage;return`@group(0) @binding(${t}) var<storage, ${r}> ${e.name}: array<${i}>;`}declareVariables(...e){return e.map(t=>this.declareVariable(t,this.variableIndex++)).join(`
`)}registerInternalVariable(e){if(e.usage!=="internal")throw new Error("cannot use input or output variable with registerInternalVariable(). use declareVariables() instead.");this.internalVariables.push(e),this.appendVariableUniforms(e)}registerInternalVariables(...e){return e.forEach(t=>this.registerInternalVariable(t)),this}registerUniform(e,t,r=1){return this.uniforms.push({name:e,type:t,length:r}),this}registerUniforms(e){return this.uniforms=this.uniforms.concat(e),this}uniformDeclaration(){if(this.uniforms.length===0)return"";let e=[];for(let{name:t,type:r,length:i}of this.uniforms)if(i&&i>4)r==="f16"?e.push(`@align(16) ${t}:array<mat2x4<${r}>, ${Math.ceil(i/8)}>`):e.push(`${t}:array<vec4<${r}>, ${Math.ceil(i/4)}>`);else{let n=i==null||i===1?r:`vec${i}<${r}>`;e.push(`${t}:${n}`)}return`
      struct Uniforms { ${e.join(", ")} };
      @group(0) @binding(${this.variableIndex}) var<uniform> uniforms: Uniforms;`}get additionalImplementations(){return this.uniformDeclaration()+this.variables.map(e=>e.impl()).join(`
`)+this.internalVariables.map(e=>e.impl()).join(`
`)}get variablesInfo(){if(this.uniforms.length===0)return;let e=t=>[12,10,1,6][["u32","f16","f32","i32"].indexOf(t)];return this.uniforms.map(t=>[e(t.type),t.length??1])}},Rd=(e,t)=>new Vs(e,t)}),Hs,zi,Gs,Ks,Xs,Zs,Oe,Md,Bd,ft=P(()=>{"use strict";J(),ie(),we(),ae(),Hs=(e,t)=>{if(!e||e.length!==1)throw new Error("Transpose requires 1 input.");if(t.length!==0&&t.length!==e[0].dims.length)throw new Error(`perm size ${t.length} does not match input rank ${e[0].dims.length}`)},zi=(e,t)=>t.length!==0?t:[...new Array(e).keys()].reverse(),Gs=(e,t)=>z.sortBasedOnPerm(e,zi(e.length,t)),Ks=(e,t,r,i)=>{let n=`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`;for(let a=0;a<t;++a)n+=`a[${e[a]}]=i[${a}];`;return n+="return a;}"},Xs=(e,t)=>{let r=[],i=[];for(let n=0;n<e.length;++n)e[n]!==1&&r.push(e[n]),e[t[n]]!==1&&i.push(t[n]);return{newShape:r,newPerm:i}},Zs=(e,t)=>{let r=0;for(let i=0;i<e.length;++i)if(t[e[i]]!==1){if(e[i]<r)return!1;r=e[i]}return!0},Oe=(e,t)=>{let r=e.dataType,i=e.dims.length,n=zi(i,t),a=Gs(e.dims,n),s=e.dims,u=a,l=i<2||Zs(n,e.dims),d;if(l)return d=g=>{let w=M("input",r,s,4),x=j("output",r,u,4);return`
  ${g.registerUniform("output_size","u32").declareVariables(w,x)}
  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    output[global_idx] = input[global_idx];
  }`},{name:"TransposeCopy",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let g=z.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(g/64/4)},programUniforms:[{type:12,data:Math.ceil(g/4)}]}},getShaderSource:d};let{newShape:f,newPerm:c}=Xs(e.dims,n),h=z.areEqual(c,[2,3,1]),y=z.areEqual(c,[3,1,2]);if(f.length===2||h||y){s=h?[f[0],f[1]*f[2]]:y?[f[0]*f[1],f[2]]:f,u=[s[1],s[0]];let g=16;return d=w=>{let x=M("a",r,s.length),$=j("output",r,u.length);return`
  ${w.registerUniform("output_size","u32").declareVariables(x,$)}
  var<workgroup> tile : array<array<${$.type.value}, ${g+1}>, ${g}>;
  ${w.mainStart([g,g,1])}
    let stride = (uniforms.output_shape[1] - 1) / ${g} + 1;
    let workgroup_id_x = workgroup_index % stride;
    let workgroup_id_y = workgroup_index / stride;
    let input_col = workgroup_id_y * ${g}u + local_id.x;
    let input_row = workgroup_id_x * ${g}u + local_id.y;
    if (input_row < uniforms.a_shape[0] && input_col < uniforms.a_shape[1]) {
      tile[local_id.y][local_id.x] = ${x.getByIndices(`${x.type.indices}(input_row, input_col)`)};
    }
    workgroupBarrier();

    let output_col = workgroup_id_x * ${g}u + local_id.x;
    let output_row = workgroup_id_y * ${g}u + local_id.y;
    if (output_row < uniforms.output_shape[0] && output_col < uniforms.output_shape[1]) {
      ${$.setByIndices(`${$.type.indices}(output_row, output_col)`,"tile[local_id.x][local_id.y]")}
    }
  }`},{name:"TransposeShared",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let w=z.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(u[1]/g),y:Math.ceil(u[0]/g)},programUniforms:[{type:12,data:w},...K(s,u)]}},getShaderSource:d}}return d=g=>{let w=M("a",r,s.length),x=j("output",r,u.length);return`
  ${g.registerUniform("output_size","u32").declareVariables(w,x)}

  ${Ks(n,i,w,x)}

  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${x.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${x.setByOffset("global_idx",w.getByIndices("aIndices"))}
  }`},{name:"Transpose",shaderCache:{hint:`${t}`,inputDependencies:["rank"]},getRunData:()=>{let g=z.size(a);return{outputs:[{dims:a,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:[{type:12,data:g},...K(s,u)]}},getShaderSource:d}},Md=(e,t)=>{Hs(e.inputs,t.perm),e.compute(Oe(e.inputs[0],t.perm))},Bd=e=>pe({perm:e.perm})}),Qs,Ys,Js,eo,to,ro,io,no,ao,so,Pe,Nd,Dd,Pd,Ld,Ud,Wd,qd,Fd,jd,Vd,Vm=P(()=>{"use strict";J(),ie(),ae(),Un(),ft(),Qs={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate * candidate",logSumExp:"bestValue + exp(candidate)",l1:"bestValue + abs(candidate)",l2:"bestValue + candidate * candidate",logSum:"bestValue + candidate"},Ys={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate",logSumExp:"bestValue + candidate",l1:"bestValue + candidate",l2:"bestValue + candidate",logSum:"bestValue + candidate"},Js={max:"_A[offset]",min:"_A[offset]",mean:"0",sum:"0",prod:"1",sumSquare:"0",logSumExp:"0",l1:"0",l2:"0",logSum:"0"},eo={max:"bestValue",min:"bestValue",sum:"bestValue",prod:"bestValue",sumSquare:"bestValue",logSumExp:"log(bestValue)",l1:"bestValue",l2:"sqrt(bestValue)",logSum:"log(bestValue)"},to=(e,t)=>{let r=[];for(let i=t-e;i<t;++i)r.push(i);return r},ro=(e,t)=>{let r=[],i=e.length;for(let a=0;a<i;a++)t.indexOf(a)===-1&&r.push(e[a]);let n=t.map(a=>e[a]);return[r,n]},io=(e,t)=>{let r=e.length+t.length,i=[],n=0;for(let a=0;a<r;a++)t.indexOf(a)===-1?i.push(e[n++]):i.push(1);return i},no=(e,t)=>{for(let r=0;r<e.length;++r)if(e[e.length-r-1]!==t-1-r)return!1;return!0},ao=(e,t)=>{let r=[];if(!no(e,t)){for(let i=0;i<t;++i)e.indexOf(i)===-1&&r.push(i);e.forEach(i=>r.push(i))}return r},so=(e,t,r,i,n,a,s)=>{let u=r[0].dims,l=z.size(a),d=z.size(s),f=M("_A",r[0].dataType,u),c=j("output",n,a),h=64;l===1&&(h=256);let y=`
          var<workgroup> aBestValues : array<f32, ${h}>;
       `,g=w=>`
        ${w.registerUniform("reduceSize","u32").declareVariables(f,c)}
        ${y}
        fn DIV_CEIL(a : u32, b : u32) -> u32 {
          return ((a - 1u) / b + 1u);
         }
         ${w.mainStart(h)}

          let outputIndex = global_idx / ${h};
          let offset = outputIndex * uniforms.reduceSize;

          var bestValue = f32(${Js[i]});
          let Length = uniforms.reduceSize;
          for (var k = local_idx; k < Length; k = k + ${h}) {
           let candidate = f32(${f.getByOffset("offset + k")});
           bestValue = ${Qs[i]};
          }
          aBestValues[local_idx] = bestValue;
          workgroupBarrier();

         var reduceSize = min(Length, ${h}u);
         for (var currentSize = reduceSize / 2u; reduceSize > 1u;
             currentSize = reduceSize / 2u) {
           let interval = DIV_CEIL(reduceSize, 2u);
           if (local_idx < currentSize) {
            let candidate = aBestValues[local_idx + interval];
            bestValue = ${Ys[i]};
            aBestValues[local_idx] = bestValue;
           }
           reduceSize = interval;
           workgroupBarrier();
         }

         if (local_idx == 0u) {
          ${c.setByOffset("outputIndex",`${i==="mean"?`${c.type.storage}(bestValue / f32(uniforms.reduceSize))`:`${c.type.storage}(${eo[i]})`}`)};
         }
        }`;return{name:e,shaderCache:{hint:`${t};${h}`,inputDependencies:["type"]},getShaderSource:g,getRunData:()=>({outputs:[{dims:a,dataType:n}],dispatchGroup:{x:l},programUniforms:[{type:12,data:d}]})}},Pe=(e,t,r,i)=>{let n=e.inputs.length===1?r:mn(e.inputs,r),a=n.axes;a.length===0&&!n.noopWithEmptyAxes&&(a=e.inputs[0].dims.map((y,g)=>g));let s=z.normalizeAxes(a,e.inputs[0].dims.length),u=s,l=e.inputs[0],d=ao(u,e.inputs[0].dims.length);d.length>0&&(l=e.compute(Oe(e.inputs[0],d),{inputs:[0],outputs:[-1]})[0],u=to(u.length,l.dims.length));let[f,c]=ro(l.dims,u),h=f;n.keepDims&&(h=io(f,s)),e.compute(so(t,n.cacheKey,[l],i,e.inputs[0].dataType,h,c),{inputs:[l]})},Nd=(e,t)=>{Pe(e,"ReduceMeanShared",t,"mean")},Dd=(e,t)=>{Pe(e,"ReduceL1Shared",t,"l1")},Pd=(e,t)=>{Pe(e,"ReduceL2Shared",t,"l2")},Ld=(e,t)=>{Pe(e,"ReduceLogSumExpShared",t,"logSumExp")},Ud=(e,t)=>{Pe(e,"ReduceMaxShared",t,"max")},Wd=(e,t)=>{Pe(e,"ReduceMinShared",t,"min")},qd=(e,t)=>{Pe(e,"ReduceProdShared",t,"prod")},Fd=(e,t)=>{Pe(e,"ReduceSumShared",t,"sum")},jd=(e,t)=>{Pe(e,"ReduceSumSquareShared",t,"sumSquare")},Vd=(e,t)=>{Pe(e,"ReduceLogSumShared",t,"logSum")}}),Le,oo,Pr,mn,Ue,uo,lo,po,co,fo,ho,mo,go,yo,_o,We,Hd,Gd,Kd,Xd,Zd,Qd,Yd,Jd,ep,tp,Un=P(()=>{"use strict";J(),ie(),we(),ae(),Vm(),Le=e=>{if(!e||e.length===0||e.length>2)throw new Error("Reduce op requires 1 or 2 inputs.");if(e.length===2&&e[1].dims.length!==1)throw new Error("Invalid axes input dims.")},oo=e=>["","",`var value = ${e.getByIndices("input_indices")};`,""],Pr=(e,t,r,i,n,a,s=!1,u=!1)=>{let l=[],d=r[0].dims,f=d.length,c=z.normalizeAxes(n,f),h=!u&&c.length===0;d.forEach((w,x)=>{h||c.indexOf(x)>=0?s&&l.push(1):l.push(w)});let y=l.length,g=z.size(l);return{name:e,shaderCache:t,getShaderSource:w=>{let x=[],$=M("_A",r[0].dataType,f),_=j("output",a,y),T=i($,_,c),S=T[2];for(let k=0,E=0;k<f;k++)h||c.indexOf(k)>=0?(s&&E++,S=`for(var j${k}: u32 = 0; j${k} < ${d[k]}; j${k}++) {
                  ${T[2].includes("last_index")?`let last_index = j${k};`:""}
                  ${$.indicesSet("input_indices",k,`j${k}`)}
                  ${S}
                }`):(x.push(`${$.indicesSet("input_indices",k,_.indicesGet("output_indices",E))};`),E++);return`

        ${w.registerUniform("output_size","u32").declareVariables($,_)}

        ${w.mainStart()}
          ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          var input_indices: ${$.type.indices};
          let output_indices = ${_.offsetToIndices("global_idx")};

          ${x.join(`
`)}
          ${T[0]}       // init ops for reduce max/min
          ${T[1]}
          ${S}
          ${T[3]}
          ${T.length===4?_.setByOffset("global_idx","value"):T.slice(4).join(`
`)}
        }`},getRunData:()=>({outputs:[{dims:l,dataType:a}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:[{type:12,data:g},...K(d,l)]})}},mn=(e,t)=>{let r=[];return e[1].dims[0]>0&&e[1].getBigInt64Array().forEach(i=>r.push(Number(i))),pe({axes:r,keepDims:t.keepDims,noopWithEmptyAxes:t.noopWithEmptyAxes})},Ue=(e,t,r,i)=>{let n=e.inputs,a=n.length===1?r:mn(n,r);e.compute(Pr(t,{hint:a.cacheKey,inputDependencies:["rank"]},[n[0]],a.noopWithEmptyAxes&&a.axes.length===0?oo:i,a.axes,n[0].dataType,a.keepDims,a.noopWithEmptyAxes),{inputs:[0]})},uo=(e,t)=>{Le(e.inputs),Ue(e,"ReduceLogSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,"value = log(value);"])},lo=(e,t)=>{Le(e.inputs),Ue(e,"ReduceL1",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += abs(${r.getByIndices("input_indices")});`,""])},po=(e,t)=>{Le(e.inputs),Ue(e,"ReduceL2",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += (t * t);`,"value = sqrt(value);"])},co=(e,t)=>{Le(e.inputs),Ue(e,"ReduceLogSumExp",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += exp(${r.getByIndices("input_indices")});`,"value = log(value);"])},fo=(e,t)=>{Le(e.inputs),Ue(e,"ReduceMax",t,(r,i,n)=>{let a=[];for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&a.push(r.indicesSet("input_indices",s,0));return[`${a.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = max(value, ${r.getByIndices("input_indices")});`,""]})},ho=(e,t)=>{Le(e.inputs),Ue(e,"ReduceMean",t,(r,i,n)=>{let a=1;for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&(a*=e.inputs[0].dims[s]);return["var sum = f32(0);","",`sum += f32(${r.getByIndices("input_indices")});`,`let value = ${i.type.value}(sum / ${a});`]})},mo=(e,t)=>{Le(e.inputs),Ue(e,"ReduceMin",t,(r,i,n)=>{let a=[];for(let s=0;s<r.rank;s++)(n.indexOf(s)>=0||n.length===0)&&a.push(`input_indices[${s}] = 0;`);return[`${a.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = min(value, ${r.getByIndices("input_indices")});`,""]})},go=(e,t)=>{Le(e.inputs),Ue(e,"ReduceProd",t,(r,i)=>[`var value = ${i.type.storage}(1);`,"",`value *= ${r.getByIndices("input_indices")};`,""])},yo=(e,t)=>{Le(e.inputs),Ue(e,"ReduceSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,""])},_o=(e,t)=>{Le(e.inputs),Ue(e,"ReduceSumSquare",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += t * t;`,""])},We=(e,t,r)=>{if(t.length===0)return r;let i=1,n=1;for(let a=0;a<t.length;a++)t.indexOf(a)===-1?i*=e[a]:n*=e[a];return n<32&&i>1024},Hd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?ho(e,t):Nd(e,t)},Gd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?lo(e,t):Dd(e,t)},Kd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?po(e,t):Pd(e,t)},Xd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?co(e,t):Ld(e,t)},Zd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?fo(e,t):Ud(e,t)},Qd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?mo(e,t):Wd(e,t)},Yd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?go(e,t):qd(e,t)},Jd=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?yo(e,t):Fd(e,t)},ep=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?_o(e,t):jd(e,t)},tp=(e,t)=>{We(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?uo(e,t):Vd(e,t)}}),Ai,rp,ip,gn,Hm=P(()=>{"use strict";J(),we(),Un(),Ai=e=>{if(!e||e.length===0||e.length>2)throw new Error("ArgMinMaxOp op requires 1 or 2 inputs.");if(e[0].dataType!==1)throw new Error("Invalid input type.")},rp=(e,t)=>{Ai(e.inputs);let r=(i,n,a)=>{let s=[];for(let u=0;u<i.rank;u++)(a.indexOf(u)>=0||a.length===0)&&s.push(`input_indices[${u}] = 0;`);return[`${s.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?"<=":"<"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",n.setByOffset("global_idx","best_index")]};e.compute(Pr("ArgMin",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},ip=(e,t)=>{Ai(e.inputs);let r=(i,n,a)=>{let s=[];for(let u=0;u<i.rank;u++)(a.indexOf(u)>=0||a.length===0)&&s.push(`input_indices[${u}] = 0;`);return[`${s.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?">=":">"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",n.setByOffset("global_idx","best_index")]};e.compute(Pr("argMax",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},gn=e=>pe(e)}),bo,Sr,wo,$o,vo,ar,xo,np,Wn=P(()=>{"use strict";J(),ie(),Pn(),ae(),bo=(e,t)=>{let r=e[0],i=e[1],n=e[2],a=e[3],s=e[4],u=e[5];if(s&&u)throw new Error("Attention cannot have both past and attention_bias");if(r.dims.length!==3)throw new Error('Input "input" must have 3 dimensions');let l=r.dims[0],d=r.dims[1],f=r.dims[2];if(n.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimensions');if(i.dims.length!==2)throw new Error('Input "weights" is expected to have 2 dimensions');if(i.dims[0]!==f)throw new Error("Input 1 dimension 0 should have same length as dimension 2 of input 0");if(n.dims[0]!==i.dims[1])throw new Error('Input "bias" dimension 0 should have same length as dimension 1 of input "weights"');let c=n.dims[0]/3,h=c,y=h;if(t.qkvHiddenSizes.length>0){if(t.qkvHiddenSizes.length!==3)throw new Error("qkv_hidden_sizes attribute should have 3 elements");for(let T of t.qkvHiddenSizes)if(T%t.numHeads!==0)throw new Error("qkv_hidden_sizes should be divisible by num_heads");c=t.qkvHiddenSizes[0],h=t.qkvHiddenSizes[1],y=t.qkvHiddenSizes[2]}let g=d;if(c!==h)throw new Error("qkv_hidden_sizes first element should be same as the second");if(n.dims[0]!==c+h+y)throw new Error('Input "bias" dimension 0 should have same length as sum of Q/K/V hidden sizes');let w=0;if(s){if(h!==y)throw new Error('Input "past" expect k_hidden_size == v_hidden_size');if(s.dims.length!==5)throw new Error('Input "past" must have 5 dimensions');if(s.dims[0]!==2)throw new Error('Input "past" first dimension must be 2');if(s.dims[1]!==l)throw new Error('Input "past" second dimension must be batch_size');if(s.dims[2]!==t.numHeads)throw new Error('Input "past" third dimension must be num_heads');if(s.dims[4]!==h/t.numHeads)throw new Error('Input "past" fifth dimension must be k_hidden_size / num_heads');t.pastPresentShareBuffer||(w=s.dims[3])}let x=g+w,$=-1,_=0;if(a)throw new Error("Mask not supported");if(s)throw new Error("past is not supported");if(u){if(u.dims.length!==4)throw new Error('Input "attention_bias" must have 4 dimensions');if(u.dims[0]!==l||u.dims[1]!==t.numHeads||u.dims[2]!==d||u.dims[3]!==x)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:l,sequenceLength:d,pastSequenceLength:w,kvSequenceLength:g,totalSequenceLength:x,maxSequenceLength:$,inputHiddenSize:f,hiddenSize:c,vHiddenSize:y,headSize:Math.floor(c/t.numHeads),vHeadSize:Math.floor(y/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:_,scale:t.scale,broadcastResPosBias:!1,passPastInKv:!1,qkvFormat:1}},Sr=(e,t,r)=>t&&e?`
      let total_sequence_length_input = u32(${t.getByOffset("0")});
      let present_sequence_length = max(total_sequence_length_input, uniforms.past_sequence_length);
      let is_subsequent_prompt: bool = sequence_length > 1 && sequence_length != total_sequence_length_input;
      let is_first_prompt: bool = is_subsequent_prompt == false && sequence_length == total_sequence_length_input;
      total_sequence_length = u32(${e?.getByOffset("batchIdx")}) + 1;
      var past_sequence_length: u32 = 0;
      if (is_first_prompt == false) {
        past_sequence_length = total_sequence_length - sequence_length;
      }
       `:`
    ${r?"let past_sequence_length = uniforms.past_sequence_length":""};
    let present_sequence_length = total_sequence_length;
    `,wo=(e,t,r,i,n,a,s,u)=>{let l=_e(s?1:a),d=64,f=a/l;f<d&&(d=32);let c=Math.ceil(a/l/d),h=[{type:12,data:t},{type:12,data:r},{type:12,data:i},{type:12,data:n},{type:12,data:f},{type:12,data:c}],y=xe(e.dataType,l),g=ke(1,l),w=["type"];s&&w.push("type"),u&&w.push("type");let x=$=>{let _=j("x",e.dataType,e.dims,l),T=[_],S=s?M("seq_lens",s.dataType,s.dims):void 0;S&&T.push(S);let k=u?M("total_sequence_length_input",u.dataType,u.dims):void 0;k&&T.push(k);let E=ke(e.dataType),C=[{name:"batch_size",type:"u32"},{name:"num_heads",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"sequence_length",type:"u32"},{name:"total_sequence_length",type:"u32"},{name:"elements_per_thread",type:"u32"}];return`
  var<workgroup> thread_max: array<f32, ${d}>;
  var<workgroup> thread_sum: array<f32, ${d}>;
  ${$.registerUniforms(C).declareVariables(...T)}
  ${$.mainStart([d,1,1])}
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let sequence_length = uniforms.sequence_length;
    var total_sequence_length = uniforms.total_sequence_length;
    ${Sr(S,k,!1)}
    let local_offset = local_idx * uniforms.elements_per_thread;
    let offset = (global_idx / ${d}) * uniforms.total_sequence_length + local_offset;
    let seq_causal_length = ${s?"u32(past_sequence_length + workgroup_id.y + 1)":"total_sequence_length"};
    var thread_max_vector = ${g}(-3.402823e+38f);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      thread_max_vector = max(${g}(x[offset + i]), thread_max_vector);
    }
    thread_max[local_idx] = ${(()=>{switch(l){case 1:return"thread_max_vector";case 2:return"max(thread_max_vector.x, thread_max_vector.y)";case 4:return"max(max(thread_max_vector.x, thread_max_vector.y), max(thread_max_vector.z, thread_max_vector.w))";default:throw new Error(`Unsupported components: ${l}`)}})()};
    workgroupBarrier();

    var max_value =  f32(-3.402823e+38f);
    for (var i = 0u; i < ${d}; i++) {
      max_value = max(thread_max[i], max_value);
    }

    var sum_vector = ${g}(0);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      sum_vector += exp(${g}(x[offset + i]) - max_value);
    }
    thread_sum[local_idx] = ${(()=>{switch(l){case 1:return"sum_vector";case 2:return"sum_vector.x + sum_vector.y";case 4:return"sum_vector.x + sum_vector.y + sum_vector.z + sum_vector.w";default:throw new Error(`Unsupported components: ${l}`)}})()};
    workgroupBarrier();

    var sum: f32 = 0;
    for (var i = 0u; i < ${d}; i++) {
      sum += thread_sum[i];
    }

    if (sum == 0) {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        x[offset + i] = ${_.type.value}(${E}(1.0) / ${E}(seq_causal_length));
      }
    } else {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        var f32input = ${g}(x[offset + i]);
        x[offset + i] = ${_.type.value}(exp(f32input - max_value) / sum);
      }
    }
      ${s?`
        for (var total_seq_id: u32 = seq_causal_length; total_seq_id + local_offset < uniforms.total_sequence_length; total_seq_id++) {
          x[offset + total_seq_id] = ${_.type.value}(${E}(0));
        }`:""};
  }`};return{name:"AttentionProbsSoftmax",shaderCache:{hint:`${d};${y};${l}`,inputDependencies:w},getShaderSource:x,getRunData:()=>({outputs:[],dispatchGroup:{x:1,y:n,z:t*r},programUniforms:h})}},$o=(e,t,r,i,n,a,s,u,l)=>{let d=s+a.kvSequenceLength,f=[a.batchSize,a.numHeads,a.sequenceLength,d],c=e>1&&i,h=a.kvNumHeads?a.kvNumHeads:a.numHeads,y=c?[a.batchSize,h,d,a.headSize]:void 0,g=a.nReps?a.nReps:1,w=a.scale===0?1/Math.sqrt(a.headSize):a.scale,x=_e(a.headSize),$=a.headSize/x,_=12,T={x:Math.ceil(d/_),y:Math.ceil(a.sequenceLength/_),z:a.batchSize*a.numHeads},S=[{type:12,data:a.sequenceLength},{type:12,data:$},{type:12,data:d},{type:12,data:a.numHeads},{type:12,data:a.headSize},{type:1,data:w},{type:12,data:s},{type:12,data:a.kvSequenceLength},{type:12,data:g}],k=c&&i&&z.size(i.dims)>0,E=["type","type"];k&&E.push("type"),n&&E.push("type"),u&&E.push("type"),l&&E.push("type");let C=[{dims:f,dataType:t.dataType,gpuDataType:0}];c&&C.push({dims:y,dataType:t.dataType,gpuDataType:0});let O=N=>{let F=M("q",t.dataType,t.dims,x),X=M("key",r.dataType,r.dims,x),G=[F,X];if(k){let Q=M("past_key",i.dataType,i.dims,x);G.push(Q)}n&&G.push(M("attention_bias",n.dataType,n.dims));let L=u?M("seq_lens",u.dataType,u.dims):void 0;L&&G.push(L);let ee=l?M("total_sequence_length_input",l.dataType,l.dims):void 0;ee&&G.push(ee);let oe=j("output",t.dataType,f),q=[oe];c&&q.push(j("present_key",t.dataType,y,x));let Y=ke(1,x),re=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"alpha",type:"f32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${_}u;

  var<workgroup> tileQ: array<${F.type.storage}, ${_*_}>;
  var<workgroup> tileK: array<${F.type.storage}, ${_*_}>;
  ${N.registerUniforms(re).declareVariables(...G,...q)}
  ${N.mainStart([_,_,1])}
    // x holds the N and y holds the M
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let kvHeadIdx = ${g===1?"headIdx":"headIdx / uniforms.n_reps"};
    let kv_num_heads = ${g===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let m = workgroup_id.y * TILE_SIZE;
    let n = workgroup_id.x * TILE_SIZE;
    let sequence_length = uniforms.M;
    var total_sequence_length = uniforms.N;
    ${Sr(L,ee,!0)}
    let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx;
    let qOffset = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
    ${k&&c?"let pastKeyOffset = absKvHeadIdx * uniforms.past_sequence_length * uniforms.K;":""};
    let kOffset = absKvHeadIdx * uniforms.kv_sequence_length * uniforms.K;
    ${c?"let presentKeyOffset = absKvHeadIdx * uniforms.N * uniforms.K;":""}
    var value = ${Y}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (global_id.y < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = q[qOffset + local_id.y * uniforms.K + w + local_id.x];
      }
      if (n + local_id.y < uniforms.N && w + local_id.x < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
      ${k&&c?`
              if (n + local_id.y < past_sequence_length) {
                tileK[idx] = past_key[pastKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
              } else if (n + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
                tileK[idx] = key[kOffset + (n + local_id.y - past_sequence_length) * uniforms.K + w + local_id.x];
              }`:`
          if (n + local_id.y < uniforms.kv_sequence_length) {
            tileK[idx] = key[kOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
          }`}
      ${c?`if (n + local_id.y < present_sequence_length) {
        present_key[presentKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x] = tileK[idx];
      }`:""}
      }
      workgroupBarrier();

      for (var k: u32 = 0u; k < TILE_SIZE && w+k < uniforms.K; k++) {
          value += ${Y}(tileQ[TILE_SIZE * local_id.y + k] * tileK[TILE_SIZE * local_id.x + k]);
      }

      workgroupBarrier();
    }

    if (global_id.y < uniforms.M && global_id.x < total_sequence_length) {
      let headOffset = workgroup_id.z * uniforms.M * uniforms.N;
      let outputIdx = headOffset + global_id.y * uniforms.N + global_id.x;
      var sum: f32 = ${(()=>{switch(x){case 1:return"value";case 2:return"value.x + value.y";case 4:return"value.x + value.y + value.z + value.w";default:throw new Error(`Unsupported components: ${x}`)}})()};
        output[outputIdx] = ${oe.type.value} (sum * uniforms.alpha) + ${n?"attention_bias[outputIdx]":"0.0"};
    }
  }`};return{name:"AttentionProbs",shaderCache:{hint:`${x};${n!==void 0};${i!==void 0};${e}`,inputDependencies:E},getRunData:()=>({outputs:C,dispatchGroup:T,programUniforms:S}),getShaderSource:O}},vo=(e,t,r,i,n,a,s=void 0,u=void 0)=>{let l=a+n.kvSequenceLength,d=n.nReps?n.nReps:1,f=n.vHiddenSize*d,c=e>1&&i,h=n.kvNumHeads?n.kvNumHeads:n.numHeads,y=c?[n.batchSize,h,l,n.headSize]:void 0,g=[n.batchSize,n.sequenceLength,f],w=12,x={x:Math.ceil(n.vHeadSize/w),y:Math.ceil(n.sequenceLength/w),z:n.batchSize*n.numHeads},$=[{type:12,data:n.sequenceLength},{type:12,data:l},{type:12,data:n.vHeadSize},{type:12,data:n.numHeads},{type:12,data:n.headSize},{type:12,data:f},{type:12,data:a},{type:12,data:n.kvSequenceLength},{type:12,data:d}],_=c&&i&&z.size(i.dims)>0,T=["type","type"];_&&T.push("type"),s&&T.push("type"),u&&T.push("type");let S=[{dims:g,dataType:t.dataType,gpuDataType:0}];c&&S.push({dims:y,dataType:t.dataType,gpuDataType:0});let k=E=>{let C=M("probs",t.dataType,t.dims),O=M("v",r.dataType,r.dims),N=[C,O];_&&N.push(M("past_value",i.dataType,i.dims));let F=s?M("seq_lens",s.dataType,s.dims):void 0;s&&N.push(F);let X=u?M("total_sequence_length_input",u.dataType,u.dims):void 0;u&&N.push(X);let G=[j("output",t.dataType,g)];c&&G.push(j("present_value",t.dataType,y));let L=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"v_hidden_size",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${w}u;
  var<workgroup> tileQ: array<${C.type.value}, ${w*w}>;
  var<workgroup> tileV: array<${C.type.value}, ${w*w}>;
  ${E.registerUniforms(L).declareVariables(...N,...G)}
  ${E.mainStart([w,w,1])}
   let headIdx = workgroup_id.z % uniforms.num_heads;
   let batchIdx = workgroup_id.z / uniforms.num_heads;
   let kvHeadIdx = ${d===1?"headIdx":"headIdx / uniforms.n_reps"};
   let kv_num_heads = ${d===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
   let m = global_id.y;
   let n = global_id.x;
   let sequence_length = uniforms.M;
   var total_sequence_length = uniforms.K;
   ${Sr(F,X,!0)}
   let offsetA = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
   let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx; // kvHeadIdx is relative to the batch
   ${_&&c?"let pastValueOffset = absKvHeadIdx * uniforms.N * uniforms.past_sequence_length + n;":""};
   let vOffset = absKvHeadIdx * uniforms.N * uniforms.kv_sequence_length + n;
   ${c?"let presentValueOffset = absKvHeadIdx * uniforms.N * uniforms.K + n;":""}
   var value = ${C.type.storage}(0);
   for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = probs[offsetA + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
        ${_&&c?`
        if (w + local_id.y < past_sequence_length) {
          tileV[idx] = past_value[pastValueOffset + (w + local_id.y) * uniforms.N];
        } else if (w + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
          tileV[idx] = v[vOffset + (w + local_id.y - past_sequence_length) * uniforms.N];
        }
      `:`
            if (w + local_id.y < uniforms.kv_sequence_length) {
              tileV[idx] = v[vOffset + (w + local_id.y) * uniforms.N];
            }`}
        ${c?`
            if (w + local_id.y < present_sequence_length) {
          present_value[presentValueOffset + (w + local_id.y) * uniforms.N] = tileV[idx];
        }`:""}
      }
     workgroupBarrier();
     for (var k: u32 = 0u; k < TILE_SIZE && w+k < total_sequence_length; k++) {
       value += tileQ[TILE_SIZE * local_id.y + k] * tileV[TILE_SIZE * k + local_id.x];
     }
     workgroupBarrier();
   }

   // we need to transpose output from BNSH_v to BSND_v
   if (m < uniforms.M && n < uniforms.N) {
     let outputIdx = batchIdx * uniforms.M * uniforms.v_hidden_size + m * uniforms.v_hidden_size
       + headIdx * uniforms.N + n;
     output[outputIdx] = value;
   }
  }`};return{name:"AttentionScore",shaderCache:{hint:`${i!==void 0};${e}`,inputDependencies:T},getRunData:()=>({outputs:S,dispatchGroup:x,programUniforms:$}),getShaderSource:k}},ar=(e,t,r,i,n,a,s,u,l,d,f=void 0,c=void 0)=>{let h=Math.min(e.outputCount,1+(s?1:0)+(u?1:0)),y=h>1?d.pastSequenceLength:0,g=y+d.kvSequenceLength,w=l&&z.size(l.dims)>0?l:void 0,x=[t,r];h>1&&s&&z.size(s.dims)>0&&x.push(s),w&&x.push(w),f&&x.push(f),c&&x.push(c);let $=e.compute($o(h,t,r,s,w,d,y,f,c),{inputs:x,outputs:h>1?[-1,1]:[-1]})[0];e.compute(wo($,d.batchSize,d.numHeads,y,d.sequenceLength,g,f,c),{inputs:f&&c?[$,f,c]:[$],outputs:[]});let _=[$,i];h>1&&u&&z.size(u.dims)>0&&_.push(u),f&&_.push(f),c&&_.push(c),e.compute(vo(h,$,i,u,d,y,f,c),{inputs:_,outputs:h>1?[0,2]:[0]})},xo=(e,t)=>{let r=[t.batchSize,t.numHeads,t.sequenceLength,t.headSize],i=t.sequenceLength,n=t.inputHiddenSize,a=t.headSize,s=12,u={x:Math.ceil(t.headSize/s),y:Math.ceil(t.sequenceLength/s),z:t.batchSize*t.numHeads},l=[e.inputs[0],e.inputs[1],e.inputs[2]],d=[{type:12,data:i},{type:12,data:n},{type:12,data:a},{type:12,data:t.numHeads},{type:12,data:t.headSize},{type:12,data:t.hiddenSize},{type:12,data:t.hiddenSize+t.hiddenSize+t.vHiddenSize}],f=c=>{let h=j("output_q",l[0].dataType,r),y=j("output_k",l[0].dataType,r),g=j("output_v",l[0].dataType,r),w=M("input",l[0].dataType,l[0].dims),x=M("weight",l[1].dataType,l[1].dims),$=M("bias",l[2].dataType,l[2].dims),_=w.type.storage,T=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"hidden_size",type:"u32"},{name:"ldb",type:"u32"}];return`
  const TILE_SIZE = ${s}u;
  var<workgroup> tileInput: array<${_}, ${s*s}>;
  var<workgroup> tileWeightQ: array<${_}, ${s*s}>;
  var<workgroup> tileWeightK: array<${_}, ${s*s}>;
  var<workgroup> tileWeightV: array<${_}, ${s*s}>;
  ${c.registerUniforms(T).declareVariables(w,x,$,h,y,g)}
  ${c.mainStart([s,s,1])}
    let batchIndex = workgroup_id.z / uniforms.num_heads;
    let headNumber = workgroup_id.z % uniforms.num_heads;
    let m = global_id.y;
    let n = global_id.x;

    let inputOffset = batchIndex * (uniforms.M * uniforms.K) + m * uniforms.K;
    let biasOffsetQ = headNumber * uniforms.head_size;
    let biasOffsetK = uniforms.hidden_size + biasOffsetQ;
    let biasOffsetV = uniforms.hidden_size + biasOffsetK;

    var valueQ = ${_}(0);
    var valueK = ${_}(0);
    var valueV = ${_}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileInput[TILE_SIZE * local_id.y + local_id.x] = input[inputOffset + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        let offset = n + (w + local_id.y) * uniforms.ldb;
        tileWeightQ[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetQ + offset];
        tileWeightK[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetK + offset];
        tileWeightV[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetV + offset];
      }
      workgroupBarrier();
      for (var k: u32 = 0u; k<TILE_SIZE && w+k < uniforms.K; k++) {
        let inputTileOffset = TILE_SIZE * local_id.y + k;
        let weightTileOffset = TILE_SIZE * k + local_id.x;
        valueQ += tileInput[inputTileOffset] * tileWeightQ[weightTileOffset];
        valueK += tileInput[inputTileOffset] * tileWeightK[weightTileOffset];
        valueV += tileInput[inputTileOffset] * tileWeightV[weightTileOffset];
      }

      workgroupBarrier();
    }

    let headOffset = (m * uniforms.N + n) % uniforms.head_size;
    valueQ += bias[headOffset + biasOffsetQ];
    valueK += bias[headOffset + biasOffsetK];
    valueV += bias[headOffset + biasOffsetV];

    let offset = workgroup_id.z * uniforms.M * uniforms.N;
    if (m < uniforms.M && n < uniforms.N) {
      let outputIdx = offset + m * uniforms.N + n;
      output_q[outputIdx] = valueQ;
      output_k[outputIdx] = valueK;
      output_v[outputIdx] = valueV;
    }
  }`};return e.compute({name:"AttentionPrepare",shaderCache:{inputDependencies:["type","type","type"]},getRunData:()=>({outputs:[{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0}],dispatchGroup:u,programUniforms:d}),getShaderSource:f},{inputs:l,outputs:[-1,-1,-1]})},np=(e,t)=>{let r=bo(e.inputs,t),[i,n,a]=xo(e,r);return ar(e,i,n,a,e.inputs[4],void 0,void 0,void 0,e.inputs[5],r)}}),To,So,ko,ap,Gm=P(()=>{"use strict";Ve(),J(),ie(),we(),ae(),To=(e,t)=>{if(!e||e.length!==5)throw new Error("BatchNormalization requires 5 inputs");let r=(i,n,a)=>{let s=n.length;if(s!==i.length)throw new Error(`${a}: num dimensions != ${s}`);n.forEach((u,l)=>{if(u!==i[l])throw new Error(`${a}: dim[${l}] do not match`)})};if(e[0].dims.length>1){let i=t.format==="NHWC"?t.spatial?e[0].dims.slice(-1):e[0].dims.slice(-1).concat(e[0].dims.slice(1,e[0].dims.length-1)):e[0].dims.slice(1,t.spatial?2:void 0);r(e[1].dims,i,"Invalid input scale"),r(e[2].dims,i,"Invalid input B"),r(e[3].dims,i,"Invalid input mean"),r(e[4].dims,i,"Invalid input var")}else r(e[1].dims,[1],"Invalid input scale"),r(e[2].dims,[1],"Invalid input B"),r(e[3].dims,[1],"Invalid input mean"),r(e[4].dims,[1],"Invalid input var")},So=(e,t)=>{let{epsilon:r,spatial:i,format:n}=t,a=e[0].dims,s=i?_e(a[a.length-1]):1,u=n==="NHWC"&&a.length>1?s:1,l=z.size(a)/s,d=i,f=d?a.length:a,c=M("x",e[0].dataType,e[0].dims,s),h=M("scale",e[1].dataType,e[1].dims,u),y=M("bias",e[2].dataType,e[2].dims,u),g=M("inputMean",e[3].dataType,e[3].dims,u),w=M("inputVar",e[4].dataType,e[4].dims,u),x=j("y",e[0].dataType,f,s),$=()=>{let T="";if(i)T=`let cOffset = ${a.length===1?"0u":n==="NHWC"?`outputIndices[${a.length-1}] / ${s}`:"outputIndices[1]"};`;else if(n==="NCHW")T=`
            ${x.indicesSet("outputIndices","0","0")}
            let cOffset = ${x.indicesToOffset("outputIndices")};`;else{T=`var cIndices = ${h.type.indices}(0);
                       cIndices[0] = outputIndices[${a.length-1}];`;for(let S=1;S<h.rank;S++)T+=`cIndices[${S}] = outputIndices[${S}];`;T+=`let cOffset = ${h.indicesToOffset("cIndices")};`}return T},_=T=>`
  const epsilon = ${r};
  ${T.registerUniform("outputSize","u32").declareVariables(c,h,y,g,w,x)}
  ${T.mainStart()}
  ${T.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
    var outputIndices = ${x.offsetToIndices(`global_idx * ${s}`)};
    ${$()}
    let scale = ${h.getByOffset("cOffset")};
    let bias = ${y.getByOffset("cOffset")};
    let inputMean = ${g.getByOffset("cOffset")};
    let inputVar = ${w.getByOffset("cOffset")};
    let x = ${c.getByOffset("global_idx")};
    let value = (x - inputMean) * inverseSqrt(inputVar + epsilon) * scale + bias;
    ${x.setByOffset("global_idx","value")}
  }`;return{name:"BatchNormalization",shaderCache:{hint:`${t.epsilon}_${t.format}_${i}_${s}`,inputDependencies:d?["rank","type","type","type","type"]:void 0},getShaderSource:_,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:d?[{type:12,data:l},...K(a)]:[{type:12,data:l}]})}},ko=e=>pe(e),ap=(e,t)=>{let{inputs:r,outputCount:i}=e,n=ko({...t,outputCount:i});if(me.webgpu.validateInputContent&&To(r,n),t.trainingMode)throw new Error("BatchNormalization trainingMode is not supported yet.");e.compute(So(r,n))}}),Io,Eo,sp,Km=P(()=>{"use strict";ie(),ae(),Io=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![320,640,1280].includes(e[0].dims[2]))throw new Error("number of channels should be 320, 640 or 1280");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},Eo=e=>{let t=e[0].dims,r=e[0].dims[2],i=z.size(t)/4,n=e[0].dataType,a=M("input",n,t,4),s=M("bias",n,[r],4),u=M("residual",n,t,4),l=j("output",n,t,4);return{name:"BiasAdd",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(i/64)}}),getShaderSource:d=>`
  const channels = ${r}u / 4;
  ${d.declareVariables(a,s,u,l)}

  ${d.mainStart()}
    ${d.guardAgainstOutOfBoundsWorkgroupSizes(i)}
    let value = ${a.getByOffset("global_idx")}
      + ${s.getByOffset("global_idx % channels")} + ${u.getByOffset("global_idx")};
    ${l.setByOffset("global_idx","value")}
  }`}},sp=e=>{Io(e.inputs),e.compute(Eo(e.inputs))}}),Co,de,op,up,lp,dp,pp,cp,fp,hp,mp,zo,gp,yp,_p,bp,tr,wp,Rr,$p,vp,xp,Tp,Sp,kp,Ip,Ep,Cp,zp,Ap,Op,Rp,Mp,Bp,Np,Oi,Dp,yn,_n,Pp,Lp,Up,Ao,Oo,Wp,qn=P(()=>{"use strict";J(),ie(),we(),ae(),Co=(e,t,r,i,n,a,s)=>{let u=Math.ceil(t/4),l="";typeof n=="string"?l=`${n}(a)`:l=n("a");let d=M("inputData",r,[u],4),f=j("outputData",i,[u],4),c=[{name:"vec_size",type:"u32"}];return s&&c.push(...s),`
      ${e.registerUniforms(c).declareVariables(d,f)}

  ${a??""}

  ${e.mainStart()}
    ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}

    let a = ${d.getByOffset("global_idx")};
    ${f.setByOffset("global_idx",l)}
  }`},de=(e,t,r,i,n,a=e.dataType,s,u)=>{let l=[{type:12,data:Math.ceil(z.size(e.dims)/4)}];return s&&l.push(...s),{name:t,shaderCache:{hint:n,inputDependencies:["type"]},getShaderSource:d=>Co(d,z.size(e.dims),e.dataType,a,r,i,u),getRunData:d=>({outputs:[{dims:e.dims,dataType:a}],dispatchGroup:{x:Math.ceil(z.size(d[0].dims)/64/4)},programUniforms:l})}},op=e=>{e.compute(de(e.inputs[0],"Abs","abs"))},up=e=>{e.compute(de(e.inputs[0],"Acos","acos"))},lp=e=>{e.compute(de(e.inputs[0],"Acosh","acosh"))},dp=e=>{e.compute(de(e.inputs[0],"Asin","asin"))},pp=e=>{e.compute(de(e.inputs[0],"Asinh","asinh"))},cp=e=>{e.compute(de(e.inputs[0],"Atan","atan"))},fp=e=>{e.compute(de(e.inputs[0],"Atanh","atanh"))},hp=e=>pe(e),mp=(e,t)=>{let r;switch(t.to){case 10:r="vec4<f16>";break;case 1:r="vec4<f32>";break;case 12:r="vec4<u32>";break;case 6:r="vec4<i32>";break;case 9:r="vec4<bool>";break;default:throw new RangeError(`not supported type (specified in attribute 'to' from 'Cast' operator): ${t.to}`)}e.compute(de(e.inputs[0],"Cast",r,void 0,t.cacheKey,t.to))},zo=e=>{let t,r,i=e.length>=2&&e[1].data!==0,n=e.length>=3&&e[2].data!==0;switch(e[0].dataType){case 1:t=i?e[1].getFloat32Array()[0]:-34028234663852886e22,r=n?e[2].getFloat32Array()[0]:34028234663852886e22;break;case 10:t=i?e[1].getUint16Array()[0]:64511,r=n?e[2].getUint16Array()[0]:31743;break;default:throw new Error("Unsupport data type")}return pe({min:t,max:r})},gp=(e,t)=>{let r=t||zo(e.inputs),i=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"Clip",n=>`clamp(${n}, vec4<${i}>(uniforms.min), vec4<${i}>(uniforms.max))`,void 0,r.cacheKey,void 0,[{type:e.inputs[0].dataType,data:r.min},{type:e.inputs[0].dataType,data:r.max}],[{name:"min",type:i},{name:"max",type:i}]),{inputs:[0]})},yp=e=>{e.compute(de(e.inputs[0],"Ceil","ceil"))},_p=e=>{e.compute(de(e.inputs[0],"Cos","cos"))},bp=e=>{e.compute(de(e.inputs[0],"Cosh","cosh"))},tr=e=>pe(e),wp=(e,t)=>{let r=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"Elu",i=>`elu_vf32(${i})`,`
  const elu_alpha_ = ${r}(${t.alpha});

  fn elu_f32(a: ${r}) -> ${r} {
  return select((exp(a) - 1.0) * elu_alpha_, a, a >= 0.0);
  }

  fn elu_vf32(v: vec4<${r}>) -> vec4<${r}> {
  return vec4(elu_f32(v.x), elu_f32(v.y), elu_f32(v.z), elu_f32(v.w));
  }`,t.cacheKey))},Rr=(e="f32")=>`
const r0: ${e} = 0.3275911;
const r1: ${e} = 0.254829592;
const r2: ${e} = -0.284496736;
const r3: ${e} = 1.421413741;
const r4: ${e} = -1.453152027;
const r5: ${e} = 1.061405429;

fn erf_vf32(v: vec4<${e}>) -> vec4<${e}> {
  let absv = abs(v);
  let x = 1.0 / (1.0 + r0 * absv);
  return sign(v) * (1.0 - ((((r5 * x + r4) * x + r3) * x + r2) * x + r1) * x * exp(-absv * absv));
}`,$p=e=>{let t=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"Erf",r=>`erf_vf32(${r})`,Rr(t)))},vp=e=>{e.compute(de(e.inputs[0],"Exp","exp"))},xp=e=>{e.compute(de(e.inputs[0],"Floor","floor"))},Tp=e=>{let t=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"Gelu",r=>`0.5 * ${r} * (1.0 + erf_vf32(${r} * 0.7071067811865475))`,Rr(t)))},Sp=(e,t)=>{let r=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"LeakyRelu",i=>`select(leaky_relu_alpha_ * ${i}, ${i}, ${i} >= vec4<${r}>(0.0))`,`const leaky_relu_alpha_ = ${r}(${t.alpha});`,t.cacheKey))},kp=e=>{e.compute(de(e.inputs[0],"Not",t=>`!${t}`))},Ip=e=>{e.compute(de(e.inputs[0],"Neg",t=>`-${t}`))},Ep=e=>{e.compute(de(e.inputs[0],"Reciprocal",t=>`1.0/${t}`))},Cp=e=>{let t=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"Relu",r=>`select(vec4<${t}>(0.0), ${r}, ${r} > vec4<${t}>(0.0))`))},zp=e=>{e.compute(de(e.inputs[0],"Sigmoid",t=>`(1.0 / (1.0 + exp(-${t})))`))},Ap=e=>pe(e),Op=(e,t)=>{let r=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"HardSigmoid",i=>`max(vec4<${r}>(0.0), min(vec4<${r}>(1.0), ${t.alpha} * ${i} + vec4<${r}>(${t.beta})))`,void 0,t.cacheKey))},Rp=e=>{e.compute(de(e.inputs[0],"Sin","sin"))},Mp=e=>{e.compute(de(e.inputs[0],"Sinh","sinh"))},Bp=e=>{e.compute(de(e.inputs[0],"Sqrt","sqrt"))},Np=e=>{e.compute(de(e.inputs[0],"Tan","tan"))},Oi=e=>`sign(${e}) * (1 - exp(-2 * abs(${e}))) / (1 + exp(-2 * abs(${e})))`,Dp=e=>{e.compute(de(e.inputs[0],"Tanh",Oi))},yn=(e="f32")=>`
const fast_gelu_a: ${e} = 0.5;
const fast_gelu_b: ${e} = 0.7978845608028654;
const fast_gelu_c: ${e} = 0.035677408136300125;

fn tanh_v(v: vec4<${e}>) -> vec4<${e}> {
  return ${Oi("v")};
}
`,_n=e=>`(fast_gelu_a + fast_gelu_a * tanh_v(${e} * (fast_gelu_c * ${e} * ${e} + fast_gelu_b))) * ${e}`,Pp=e=>{let t=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"FastGelu",_n,yn(t),void 0,e.inputs[0].dataType))},Lp=(e,t)=>{let r=ke(e.inputs[0].dataType);return e.compute(de(e.inputs[0],"ThresholdedRelu",i=>`select(vec4<${r}>(0.0), ${i}, ${i} > thresholded_relu_alpha_)`,`const thresholded_relu_alpha_ = vec4<${r}>(${t.alpha});`,t.cacheKey)),0},Up=e=>{e.compute(de(e.inputs[0],"Log","log"))},Ao=(e,t)=>`
const alpha = vec4<${e}>(${t});
const one = ${e}(1.0);
const zero = ${e}(0.0);

fn quick_gelu_impl(x: vec4<${e}>) -> vec4<${e}> {
  let v = x *alpha;
  var x1 : vec4<${e}>;
  for (var i = 0; i < 4; i = i + 1) {
    if (v[i] >= zero) {
      x1[i] = one / (one + exp(-v[i]));
    } else {
      x1[i] = one - one / (one + exp(v[i]));
    }
  }
  return x * x1;
}
`,Oo=e=>`quick_gelu_impl(${e})`,Wp=(e,t)=>{let r=ke(e.inputs[0].dataType);e.compute(de(e.inputs[0],"QuickGelu",Oo,Ao(r,t.alpha),t.cacheKey,e.inputs[0].dataType))}}),Ro,Mo,qp,Xm=P(()=>{"use strict";ie(),ae(),qn(),Ro=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![2560,5120,10240].includes(e[0].dims[2]))throw new Error("hidden state should be 2560, 5120 or 10240");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},Mo=e=>{let t=e[0].dims.slice();t[2]=t[2]/2;let r=M("input",e[0].dataType,e[0].dims,4),i=M("bias",e[0].dataType,[e[0].dims[2]],4),n=j("output",e[0].dataType,t,4),a=z.size(t)/4,s=xe(e[0].dataType);return{name:"BiasSplitGelu",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(a/64)}}),getShaderSource:u=>`
  const M_SQRT2 = sqrt(2.0);
  const halfChannels = ${e[0].dims[2]/4/2}u;

  ${u.declareVariables(r,i,n)}

  ${Rr(s)}

  ${u.mainStart()}
    ${u.guardAgainstOutOfBoundsWorkgroupSizes(a)}
    let biasIdx = global_idx % halfChannels;
    let batchIndex = global_idx / halfChannels;
    let inputOffset = biasIdx + batchIndex * halfChannels * 2;
    let valueLeft = input[inputOffset] + bias[biasIdx];
    let valueRight = input[inputOffset + halfChannels] + bias[biasIdx + halfChannels];
    let geluRight = valueRight * 0.5 * (erf_vf32(valueRight / M_SQRT2) + 1);

    ${n.setByOffset("global_idx","valueLeft * geluRight")}
  }`}},qp=e=>{Ro(e.inputs),e.compute(Mo(e.inputs))}}),Bo,No,qe,Fp,jp,Vp,Hp,Gp,Kp,Xp,Zp,Qp,Yp,Zm=P(()=>{"use strict";J(),ie(),ae(),Bo=(e,t,r,i,n,a,s,u,l,d,f,c)=>{let h,y;typeof u=="string"?h=y=(_,T)=>`${u}((${_}),(${T}))`:typeof u=="function"?h=y=u:(h=u.scalar,y=u.vector);let g=j("outputData",f,i.length,4),w=M("aData",l,t.length,4),x=M("bData",d,r.length,4),$;if(n)if(a){let _=z.size(t)===1,T=z.size(r)===1,S=t.length>0&&t[t.length-1]%4===0,k=r.length>0&&r[r.length-1]%4===0;_||T?$=g.setByOffset("global_idx",y(_?`${w.type.value}(${w.getByOffset("0")}.x)`:w.getByOffset("global_idx"),T?`${x.type.value}(${x.getByOffset("0")}.x)`:x.getByOffset("global_idx"))):$=`
            let outputIndices = ${g.offsetToIndices("global_idx * 4u")};
            let offsetA = ${w.broadcastedIndicesToOffset("outputIndices",g)};
            let offsetB = ${x.broadcastedIndicesToOffset("outputIndices",g)};
            ${g.setByOffset("global_idx",y(s||S?w.getByOffset("offsetA / 4u"):`${w.type.value}(${w.getByOffset("offsetA / 4u")}[offsetA % 4u])`,s||k?x.getByOffset("offsetB / 4u"):`${x.type.value}(${x.getByOffset("offsetB / 4u")}[offsetB % 4u])`))}
          `}else $=g.setByOffset("global_idx",y(w.getByOffset("global_idx"),x.getByOffset("global_idx")));else{if(!a)throw new Error("no necessary to use scalar implementation for element-wise binary op implementation.");let _=(T,S,k="")=>{let E=`aData[indexA${S}][componentA${S}]`,C=`bData[indexB${S}][componentB${S}]`;return`
            let outputIndices${S} = ${g.offsetToIndices(`global_idx * 4u + ${S}u`)};
            let offsetA${S} = ${w.broadcastedIndicesToOffset(`outputIndices${S}`,g)};
            let offsetB${S} = ${x.broadcastedIndicesToOffset(`outputIndices${S}`,g)};
            let indexA${S} = offsetA${S} / 4u;
            let indexB${S} = offsetB${S} / 4u;
            let componentA${S} = offsetA${S} % 4u;
            let componentB${S} = offsetB${S} % 4u;
            ${T}[${S}] = ${k}(${h(E,C)});
          `};f===9?$=`
            var data = vec4<u32>(0);
            ${_("data",0,"u32")}
            ${_("data",1,"u32")}
            ${_("data",2,"u32")}
            ${_("data",3,"u32")}
            outputData[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:$=`
            ${_("outputData[global_idx]",0)}
            ${_("outputData[global_idx]",1)}
            ${_("outputData[global_idx]",2)}
            ${_("outputData[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(w,x,g)}

        ${c??""}

        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${$}
      }`},No=(e,t,r,i,n,a,s=r.dataType)=>{let u=r.dims.map(w=>Number(w)??1),l=i.dims.map(w=>Number(w)??1),d=!z.areEqual(u,l),f=u,c=z.size(u),h=!1,y=!1,g=[d];if(d){let w=Bt.calcShape(u,l,!1);if(!w)throw new Error("Can't perform binary op on the given tensors");f=w.slice(),c=z.size(f);let x=z.size(u)===1,$=z.size(l)===1,_=u.length>0&&u[u.length-1]%4===0,T=l.length>0&&l[l.length-1]%4===0;g.push(x),g.push($),g.push(_),g.push(T);let S=1;for(let k=1;k<f.length;k++){let E=u[u.length-k],C=l[l.length-k];if(E===C)S*=E;else break}S%4===0?(y=!0,h=!0):(x||$||_||T)&&(h=!0)}else h=!0;return g.push(h),{name:e,shaderCache:{hint:t+g.map(w=>w.toString()).join("_"),inputDependencies:["rank","rank"]},getShaderSource:w=>Bo(w,u,l,f,h,d,y,n,r.dataType,i.dataType,s,a),getRunData:()=>({outputs:[{dims:f,dataType:s}],dispatchGroup:{x:Math.ceil(c/64/4)},programUniforms:[{type:12,data:Math.ceil(z.size(f)/4)},...K(u,l,f)]})}},qe=(e,t,r,i,n,a)=>{e.compute(No(t,n??"",e.inputs[0],e.inputs[1],r,i,a))},Fp=e=>{qe(e,"Add",(t,r)=>`${t}+${r}`)},jp=e=>{qe(e,"Div",(t,r)=>`${t}/${r}`)},Vp=e=>{qe(e,"Equal",{scalar:(t,r)=>`u32(${t}==${r})`,vector:(t,r)=>`vec4<u32>(${t}==${r})`},void 0,void 0,9)},Hp=e=>{qe(e,"Mul",(t,r)=>`${t}*${r}`)},Gp=e=>{let t=M("input",e.inputs[0].dataType,e.inputs[0].dims).type.value;qe(e,"Pow",{scalar:(r,i)=>`pow_custom(${r},${i})`,vector:(r,i)=>`pow_vector_custom(${r},${i})`},`
    fn pow_custom(a : ${t}, b : ${t}) -> ${t} {
      if (b == ${t}(0.0)) {
        return ${t}(1.0);
      } else if (a < ${t}(0.0) && f32(b) != floor(f32(b))) {
        return ${t}(pow(f32(a), f32(b))); // NaN
      }
      return select(sign(a), ${t}(1.0), round(f32(abs(b) % ${t}(2.0))) != 1.0) * ${t}(${t==="i32"?"round":""}(pow(f32(abs(a)), f32(b))));
    }
    fn pow_vector_custom(a : vec4<${t}>, b : vec4<${t}>) -> vec4<${t}> {
      // TODO: implement vectorized pow
      return vec4<${t}>(pow_custom(a.x, b.x), pow_custom(a.y, b.y), pow_custom(a.z, b.z), pow_custom(a.w, b.w));
    }
      `)},Kp=e=>{qe(e,"Sub",(t,r)=>`${t}-${r}`)},Xp=e=>{qe(e,"Greater",{scalar:(t,r)=>`u32(${t}>${r})`,vector:(t,r)=>`vec4<u32>(${t}>${r})`},void 0,void 0,9)},Zp=e=>{qe(e,"Less",{scalar:(t,r)=>`u32(${t}<${r})`,vector:(t,r)=>`vec4<u32>(${t}<${r})`},void 0,void 0,9)},Qp=e=>{qe(e,"GreaterOrEqual",{scalar:(t,r)=>`u32(${t}>=${r})`,vector:(t,r)=>`vec4<u32>(${t}>=${r})`},void 0,void 0,9)},Yp=e=>{qe(e,"LessOrEqual",{scalar:(t,r)=>`u32(${t}<=${r})`,vector:(t,r)=>`vec4<u32>(${t}<=${r})`},void 0,void 0,9)}}),Do,Po,Lo,Uo,Jp,ec,Qm=P(()=>{"use strict";J(),ie(),we(),ae(),Do=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");let r=0,i=e[r],n=i.dataType,a=i.dims.length;e.forEach((s,u)=>{if(u!==r){if(s.dataType!==n)throw new Error("input tensors should be one type");if(s.dims.length!==a)throw new Error("input tensors should have the same shape");s.dims.forEach((l,d)=>{if(d!==t&&l!==i.dims[d])throw new Error("non concat dimensions must match")})}})},Po=(e,t)=>`
  fn calculateInputIndex(index: u32) -> u32 {
    let sizeInConcatAxis = array<u32, ${e}u>(${t});
    for (var i: u32 = 0u; i < ${e}; i += 1u ) {
      if (index < sizeInConcatAxis[i]) {
        return i;
      }
    }
    return ${e}u;
  }`,Lo=(e,t)=>{let r=e.length,i=[];for(let n=0;n<r;++n){let a=t.setByOffset("global_idx",e[n].getByIndices("indices"));r===1?i.push(a):n===0?i.push(`if (inputIndex == ${n}u) { ${a} }`):n===r-1?i.push(`else { ${a} }`):i.push(`else if (inputIndex == ${n}) { ${a} }`)}return i.join(`
`)},Uo=(e,t,r,i)=>{let n=z.size(r),a=new Array(e.length),s=new Array(e.length),u=0,l=[],d=[],f=[{type:12,data:n}];for(let w=0;w<e.length;++w)u+=e[w].dims[t],a[w]=u,d.push(e[w].dims.length),s[w]=M(`input${w}`,i,d[w]),l.push("rank"),f.push({type:12,data:a[w]});for(let w=0;w<e.length;++w)f.push(...K(e[w].dims));f.push(...K(r));let c=j("output",i,r.length),h=c.indicesGet("indices",t),y=Array.from(Array(a.length).keys()).map(w=>`uniforms.sizeInConcatAxis${w}`).join(","),g=w=>`

  ${(()=>{w.registerUniform("outputSize","u32");for(let x=0;x<e.length;x++)w.registerUniform(`sizeInConcatAxis${x}`,"u32");return w.declareVariables(...s,c)})()}

  ${Po(a.length,y)}

  ${w.mainStart()}
    ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

    var indices = ${c.offsetToIndices("global_idx")};

    let inputIndex = calculateInputIndex(${h});
    if (inputIndex != 0u) {
      let sizeInConcatAxis = array<u32, ${a.length}u>(${y});
      ${h} -= sizeInConcatAxis[inputIndex - 1u];
    }

    ${Lo(s,c)}
  }`;return{name:"Concat",shaderCache:{hint:`${t}`,inputDependencies:l},getRunData:()=>({outputs:[{dims:r,dataType:i}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:f}),getShaderSource:g}},Jp=(e,t)=>{let r=e.inputs,i=r[0].dims,n=z.normalizeAxis(t.axis,i.length);Do(r,n);let a=i.slice();a[n]=r.reduce((u,l)=>u+(l.dims.length>n?l.dims[n]:0),0);let s=r.filter(u=>z.size(u.dims)>0);e.compute(Uo(s,n,a,r[0].dataType),{inputs:s})},ec=e=>pe({axis:e.axis})}),vt,xt,Tt,Fn,kt=P(()=>{"use strict";J(),ie(),vt=(e,t,r="f32")=>{switch(e.activation){case"Relu":return`value = max(value, ${t}(0.0));`;case"Sigmoid":return`value = (${t}(1.0) / (${t}(1.0) + exp(-value)));`;case"Clip":return`value = clamp(value, ${t}(${r}(uniforms.clip_min)), ${t}(${r}(uniforms.clip_max)));`;case"HardSigmoid":return`value = max(${t}(0.0), min(${t}(1.0), ${r}(uniforms.alpha) * value + ${r}(uniforms.beta)));`;case"LeakyRelu":return`value = select(${r}(uniforms.alpha) * value, value, value >= ${t}(0.0));`;case"Tanh":return`let e2x = exp(-2.0 * abs(value));
              value = sign(value) * (1.0 - e2x) / (1.0 + e2x);
        `;case"":return"";default:throw new Error(`Unsupported activation ${e.activation}`)}},xt=(e,t)=>{e.activation==="Clip"?t.push({type:1,data:e.clipMax},{type:1,data:e.clipMin}):e.activation==="HardSigmoid"?t.push({type:1,data:e.alpha},{type:1,data:e.beta}):e.activation==="LeakyRelu"&&t.push({type:1,data:e.alpha})},Tt=(e,t)=>{e.activation==="Clip"?t.push({name:"clip_max",type:"f32"},{name:"clip_min",type:"f32"}):e.activation==="HardSigmoid"?t.push({name:"alpha",type:"f32"},{name:"beta",type:"f32"}):e.activation==="LeakyRelu"&&t.push({name:"alpha",type:"f32"})},Fn=e=>{let t=e?.activation||"";if(t==="HardSigmoid"){let[r,i]=e?.activation_params||[.2,.5];return{activation:t,alpha:r,beta:i}}else if(t==="Clip"){let[r,i]=e?.activation_params||[kd,Id];return{activation:t,clipMax:i,clipMin:r}}else if(t==="LeakyRelu"){let[r]=e?.activation_params||[.01];return{activation:t,alpha:r}}return{activation:t}}}),Te,tc,jn=P(()=>{"use strict";Te=(e,t)=>{switch(e){case 1:return t;case 2:return`vec2<${t}>`;case 3:return`vec3<${t}>`;case 4:return`vec4<${t}>`;default:throw new Error(`${e}-component is not supported.`)}},tc=e=>`
      ${e?"value = value + getBiasByOutputCoords(coords);":""}
      `}),rc,Ym=P(()=>{"use strict";rc=e=>`
fn getIndexFromCoords4D(coords : vec4<i32>, shape : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
      shape.y * shape.z * shape.w, shape.z * shape.w, shape.w, 1));
}
fn getOutputIndexFromCoords(coords : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
    i32(${e}.x), i32(${e}.y), i32(${e}.z), 1));
}
`}),ir,Vn,Hn=P(()=>{"use strict";J(),ie(),ae(),kt(),ir=(e,t,r,i,n)=>{let a=i-r;return`
      ${Array.from({length:r}).map((s,u)=>`
      if (${V(t.shape,u,t.rank)} != 1) {
        ${t.indicesSet(e,u,V(n,u+a,i))}
      } else {
        ${t.indicesSet(e,u,0)}
      }`).join("")}
`},Vn=(e,t,r,i,n=!1,a)=>{let s=e[0].dims,u=e[1].dims,l=s[s.length-2],d=u[u.length-1],f=s[s.length-1],c=_e(d),h=_e(f),y=_e(l),g=z.size(r)/c/y,w=e.length>2,x=i?i.slice(0,-2):r.slice(0,-2),$=[z.size(x),l,d],_=[{type:12,data:g},{type:12,data:l},{type:12,data:d},{type:12,data:f}];xt(t,_),_.push(...K(x,s,u)),w&&_.push(...K(e[2].dims)),_.push(...K($));let T=S=>{let k=Ln("batch_dims",e[0].dataType,x.length),E=M("a",e[0].dataType,s.length,h),C=M("b",e[1].dataType,u.length,c),O=j("output",e[0].dataType,$.length,c),N=xe(O.type.tensor),F=vt(t,O.type.value,N),X=[E,C],G="";if(w){let oe=n?c:1;X.push(M("bias",e[2].dataType,e[2].dims.length,oe)),G=`${n?`value += bias[col / ${oe}];`:`value += ${O.type.value}(bias[row + i]);`}`}let L=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"}];Tt(t,L);let ee=()=>{let oe=`var a_data: ${E.type.value};`;for(let q=0;q<h;q++)oe+=`
              let b_data${q} = b[(b_offset + (k + ${q}) * uniforms.N + col) / ${c}];`;for(let q=0;q<y;q++){oe+=`a_data = a[(a_offset + (row + ${q}) * uniforms.K + k) / ${h}];`;for(let Y=0;Y<h;Y++)oe+=`
            values[${q}] = fma(${C.type.value}(a_data${h===1?"":`[${Y}]`}), b_data${Y}, values[${q}]);
`}return oe};return`
  ${S.registerUniforms(L).registerInternalVariables(k).declareVariables(...X,O)}
  ${S.mainStart()}
    ${S.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let col = (global_idx % (uniforms.N / ${c})) * ${c};
    var index1 = global_idx / (uniforms.N / ${c});
    let stride1 = uniforms.M / ${y};
    let row = (index1 % stride1) * ${y};
    let batch = index1 / stride1;

    ${r.length===2?"":`let batch_indices = ${k.offsetToIndices("batch")};`}

    var a_indices: ${E.type.indices};
    ${ir("a_indices",E,E.rank-2,k.rank,"batch_indices")}
    ${E.indicesSet("a_indices",E.rank-2,0)}
    ${E.indicesSet("a_indices",E.rank-1,0)}
    let a_offset = ${E.indicesToOffset("a_indices")};

    var b_indices: ${C.type.indices};
    ${ir("b_indices",C,C.rank-2,k.rank,"batch_indices")}
    ${C.indicesSet("b_indices",C.rank-2,0)}
    ${C.indicesSet("b_indices",C.rank-1,0)}
    let b_offset = ${C.indicesToOffset("b_indices")};
    var values: array<${O.type.value}, ${y}>;
    for (var k: u32 = 0u; k < uniforms.K; k = k + ${h}) {
      ${ee()}
    }
    for (var i = 0u; i < ${y}u; i++) {
      var value = values[i];
      ${G}
      ${F}
      let cur_indices = ${O.type.indices}(batch, row + i, col);
      let offset = ${O.indicesToOffset("cur_indices")};
      ${O.setByOffset(`offset / ${c}`,"value")};
    }
  }
  `};return{name:"MatMulNaive",shaderCache:{hint:`${t.activation};${c};${h};${y};${n}`,inputDependencies:w?["rank","rank","rank"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:a?a(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:_}),getShaderSource:T}}}),Wo,qo,bn,Ri,Fo,wn,jo,Lr,Gn=P(()=>{"use strict";J(),ie(),ae(),kt(),Hn(),jn(),Wo=(e,t)=>e?`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          kStart + inputRow,
          globalRowStart / innerElementSize + inputCol${t?", batchIndices":""});
        `:`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          globalRow + innerRow,
          kStart / innerElementSize + inputCol${t?", batchIndices":""});
        `,qo=(e,t)=>e?`
        let ACached0 = mm_Asub[k * innerElementSize][localRow];
        let ACached1 = mm_Asub[k * innerElementSize + 1][localRow];
        let ACached2 = mm_Asub[k * innerElementSize + 2][localRow];
        ${t===3?"":"let ACached3 = mm_Asub[k * innerElementSize + 3][localRow];"}
        for (var i = 0; i < rowPerThread; i = i + 1) {
          acc[i] = BCached0 * ACached0[i] + acc[i];
          acc[i] = BCached1 * ACached1[i] + acc[i];
          acc[i] = BCached2 * ACached2[i] + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached3[i] + acc[i];"}
        }`:`
        for (var i = 0; i < rowPerThread; i = i + 1) {
          let ACached = mm_Asub[tileRow + i][k];
          acc[i] = BCached0 * ACached.x + acc[i];
          acc[i] = BCached1 * ACached.y + acc[i];
          acc[i] = BCached2 * ACached.z + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached.w + acc[i];"}
        }`,bn=(e,t,r="f32",i,n=!1,a=32,s=!1,u=32)=>{let l=t[1]*e[1],d=t[0]*e[0],f=n?l:a,c=n?a:l,h=f/t[0],y=a/t[1];if(!((n&&h===4&&e[1]===4||!n&&(h===3||h===4))&&f%t[0]===0&&a%t[1]===0&&e[0]===4))throw new Error(`If transposeA ${n} is true, innerElementSize ${h} and workPerThread[1] ${e[1]} must be 4.
      Otherwise, innerElementSize ${h} must be 3 or 4.
  tileAWidth ${f} must be divisible by workgroupSize[0]${t[0]}. tileInner ${a} must be divisible by workgroupSize[1] ${t[1]}. colPerThread ${e[0]} must be 4.`);return`
var<workgroup> mm_Asub: array<array<vec${h}<${r}>, ${f/h}>, ${c}>;
var<workgroup> mm_Bsub: array<array<vec4<${r}>, ${d/e[0]}>, ${a}>;

const rowPerThread = ${e[1]};
const colPerThread = ${e[0]};
const innerElementSize = ${h};
const tileInner = ${a};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
  let localRow = i32(localId.y);
  let tileRow = localRow * rowPerThread;
  let tileCol = i32(localId.x);

  let globalRow =i32(globalId.y) * rowPerThread;
  let globalCol = i32(globalId.x);
  let batch = ${s?"0":"i32(globalId.z)"};
  ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
  let globalRowStart = i32(workgroupId.y) * ${l};

  let num_tiles = ${s?`${Math.ceil(u/a)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
  var kStart = ${s?`i32(globalId.z) * ${u}`:"0"};

  var acc: array<vec4<${r}>, rowPerThread>;

  // Loop over shared dimension.
  let tileRowB = localRow * ${y};
  for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let inputRow = tileRow + innerRow;
          let inputCol = tileCol;
          ${Wo(n,i)}
      }

      // Load one tile of B into local memory.
      for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
          let inputRow = tileRowB + innerRow;
          let inputCol = tileCol;
          mm_Bsub[inputRow][inputCol] = mm_readB(batch, kStart + inputRow, globalCol${i?", batchIndices":""});
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      for (var k = 0; k < tileInner / innerElementSize; k = k + 1) {
          let BCached0 = mm_Bsub[k * innerElementSize][tileCol];
          let BCached1 = mm_Bsub[k * innerElementSize + 1][tileCol];
          let BCached2 = mm_Bsub[k * innerElementSize + 2][tileCol];
          ${h===3?"":"let BCached3 = mm_Bsub[k * innerElementSize + 3][tileCol];"}

          ${qo(n,h)}
      }

      workgroupBarrier();
  }

  for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      mm_write(batch, globalRow + innerRow, globalCol, acc[innerRow]);
  }
}`},Ri=(e,t)=>e?`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              kStart + inputRow,
              globalRowStart + inputCol${t?", batchIndices":""});
            `:`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              globalRowStart + inputRow,
              kStart + inputCol${t?", batchIndices":""});
            `,Fo=e=>e?"let ACached = mm_Asub[k][tileRow + innerRow];":"let ACached = mm_Asub[tileRow + innerRow][k];",wn=(e,t,r="f32",i,n=!1,a=32,s=!1,u=32,l=!1)=>{let d=e[1]*t[1],f=e[0]*t[0],c=n?d:a,h=n?a:d;if(!(h%t[1]===0&&c%t[0]===0&&a%t[1]===0))throw new Error(`tileAHight ${h} must be divisible by workgroupSize[1]${t[1]}, tileAWidth ${c} must be divisible by workgroupSize[0]${t[0]}, tileInner ${a} must be divisible by workgroupSize[1]${t[1]}`);let y=h/t[1],g=c/t[0],w=a/t[1],x=l?`
    let localRow = i32(localId.y);
    let localCol = i32(localId.x);
    let globalRowStart = i32(workgroupId.y) * ${d};
    let globalColStart = i32(workgroupId.x) * ${f};

    // Loop over shared dimension.
    for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var inputRow = localRow; inputRow < ${h}; inputRow = inputRow + ${t[1]}) {
        for (var inputCol = localCol; inputCol < ${c}; inputCol = inputCol + ${t[0]}) {
          ${Ri(n,i)}
        }
      }
      // Load one tile of B into local memory.
      for (var inputRow = localRow; inputRow < ${a}; inputRow = inputRow + ${t[1]}) {
            for (var inputCol = localCol; inputCol < ${f}; inputCol = inputCol + ${t[0]}) {
          mm_Bsub[inputRow][inputCol] = mm_readB(batch,
            kStart + inputRow,
            globalColStart + inputCol${i?", batchIndices":""});
        }
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      var BCached : array<${r}, colPerThread>;
      for (var k = 0; k < tileInner; k = k + 1) {
        for (var inner = 0; inner < colPerThread; inner = inner + 1) {
          BCached[inner] = mm_Bsub[k][localCol + inner * ${t[0]}];
        }
        for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let ACached = ${n?`mm_Asub[k][localRow + innerRow * ${t[1]}];`:`mm_Asub[localRow + innerRow * ${t[1]}][k];`}
          for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
            acc[innerRow][innerCol] = acc[innerRow][innerCol] +
                ACached * BCached[innerCol];
          }
        }
      }
      workgroupBarrier();
    }
    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      let gRow = globalRowStart + localRow + innerRow * ${t[1]};
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        let gCol = globalColStart + localCol + innerCol * ${t[0]};
        mm_write(batch, gRow, gCol, acc[innerRow][innerCol]);
      }
    }
    `:`
let tileRow = i32(localId.y) * rowPerThread;
let tileCol = i32(localId.x) * colPerThread;

let globalRow = i32(globalId.y) * rowPerThread;
let globalCol = i32(globalId.x) * colPerThread;
let globalRowStart = i32(workgroupId.y) * ${d};

let tileRowA = i32(localId.y) * ${y};
let tileColA = i32(localId.x) * ${g};
let tileRowB = i32(localId.y) * ${w};
// Loop over shared dimension.
for (var t = 0; t < num_tiles; t = t + 1) {
  // Load one tile of A into local memory.
  for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < ${g}; innerCol = innerCol + 1) {
      let inputRow = tileRowA + innerRow;
      let inputCol = tileColA + innerCol;
      ${Ri(n,i)}
    }
  }

  // Load one tile of B into local memory.
  for (var innerRow = 0; innerRow < ${w}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
      let inputRow = tileRowB + innerRow;
      let inputCol = tileCol + innerCol;
      mm_Bsub[inputRow][inputCol] = mm_readB(batch,
        kStart + inputRow,
        globalCol + innerCol${i?", batchIndices":""});
    }
  }
  kStart = kStart + tileInner;
  workgroupBarrier();

  // Compute acc values for a single thread.
  var BCached : array<${r}, colPerThread>;
  for (var k = 0; k < tileInner; k = k + 1) {
    for (var inner = 0; inner < colPerThread; inner = inner + 1) {
      BCached[inner] = mm_Bsub[k][tileCol + inner];
    }

    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      ${Fo(n)}
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        acc[innerRow][innerCol] = acc[innerRow][innerCol] + ACached * BCached[innerCol];
      }
    }
  }

  workgroupBarrier();
}

for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
  for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
    mm_write(batch, globalRow + innerRow, globalCol + innerCol,
        acc[innerRow][innerCol]);
  }
}
`;return`
  var<workgroup> mm_Asub : array<array<${r}, ${c}>, ${h}>;
  var<workgroup> mm_Bsub : array<array<${r}, ${f}>, ${a}>;
  const rowPerThread = ${e[1]};
  const colPerThread = ${e[0]};
  const tileInner = ${a};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
    let batch = ${s?"0":"i32(globalId.z)"};
    ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
    let num_tiles = ${s?`${Math.ceil(u/a)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
    var kStart = ${s?`i32(globalId.z) * ${u}`:"0"};

    var acc : array<array<${r}, colPerThread>, rowPerThread>;
    ${x}
  }
`},jo=(e,t,r,i,n=!1)=>{let[a,s,u,l]=i,d=xe(i[0].type.tensor);return`
    fn mm_readA(batch: i32, row: i32, colIn: i32, batchIndices: ${a.type.indices}) -> ${Te(e,d)} {
      var value = ${Te(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_a_outer && col < uniforms.dim_inner)
      {
        var aIndices: ${s.type.indices};
        ${ir("aIndices",s,s.rank-2,a.rank,"batchIndices")}
        ${s.indicesSet("aIndices",s.rank-2,"u32(row)")}
        ${s.indicesSet("aIndices",s.rank-1,"u32(colIn)")}
        value = ${s.getByIndices("aIndices")};
      }
      return value;
    }

    fn mm_readB(batch: i32, row: i32, colIn: i32, batchIndices: ${a.type.indices}) -> ${Te(e,d)} {
      var value = ${Te(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_inner && col < uniforms.dim_b_outer)
      {
        var bIndices: ${u.type.indices};
        ${ir("bIndices",u,u.rank-2,a.rank,"batchIndices")}
        ${u.indicesSet("bIndices",u.rank-2,"u32(row)")}
        ${u.indicesSet("bIndices",u.rank-1,"u32(colIn)")}
        value = ${u.getByIndices("bIndices")};
      }
      return value;
    }

    fn mm_write(batch: i32, row: i32, colIn: i32, valueIn: ${Te(e,d)}) {
      let col = colIn * ${e};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer) {
        var value = valueIn;
        let coords = vec3<i32>(batch, row, colIn);
        ${t?`value = value + ${n?"bias[colIn]":`${Te(e,d)}(bias[row])`};`:""}
        ${r}
        ${l.setByIndices("vec3<u32>(coords)","value")}
      }
    }
    `},Lr=(e,t,r,i,n=!1,a)=>{let s=e[0].dims,u=e[1].dims,l=s.slice(0,-2),d=u.slice(0,-2),f=i?i.slice(0,-2):r.slice(0,-2),c=z.size(f),h=s[s.length-2],y=s[s.length-1],g=u[u.length-1],w=y%4===0&&g%4===0,x=h<=8?[4,1,1]:[4,4,1],$=[8,8,1],_=[Math.ceil(g/$[0]/x[0]),Math.ceil(h/$[1]/x[1]),Math.ceil(c/$[2]/x[2])],T=w?4:1,S=[...l,h,y/T],k=S.length,E=[...d,y,g/T],C=E.length,O=[c,h,g/T],N=[{type:6,data:h},{type:6,data:g},{type:6,data:y}];xt(t,N),N.push(...K(f,S,E));let F=["rank","rank"],X=e.length>2;X&&(N.push(...K(e[2].dims)),F.push("rank")),N.push(...K(O));let G=L=>{let ee=f.length,oe=Ln("batchDims",e[0].dataType,ee,1),q=xe(e[0].dataType),Y=M("a",e[0].dataType,k,T),re=M("b",e[1].dataType,C,T),Q=j("result",e[0].dataType,O.length,T),fe=[Y,re];if(X){let ne=n?T:1;fe.push(M("bias",e[2].dataType,e[2].dims.length,ne))}let B=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"}];Tt(t,B);let W=xe(Q.type.tensor),te=vt(t,Q.type.value,W),A=jo(T,X,te,[oe,Y,re,Q],n);return`
  ${L.registerUniforms(B).registerInternalVariables(oe).declareVariables(...fe,Q)}
  ${A}
  ${w?bn(x,$,q,oe):wn(x,$,q,oe)}
                   `};return{name:"MatMul",shaderCache:{hint:`${x};${t.activation};${w};${n}`,inputDependencies:F},getRunData:()=>({outputs:[{dims:a?a(r):r,dataType:e[0].dataType}],dispatchGroup:{x:_[0],y:_[1],z:_[2]},programUniforms:N}),getShaderSource:G}}}),Vo,ic,Jm=P(()=>{"use strict";J(),rt(),ae(),kt(),jn(),Ym(),Gn(),Vo=(e,t,r,i,n=!1,a,s=4,u=4,l=4,d="f32")=>{let f=N=>{switch(N){case 1:return"resData = x[xIndex];";case 3:return`resData = vec3<${d}>(x[xIndex], x[xIndex + 1], x[xIndex + 2]);`;case 4:return"resData = x[xIndex / 4];";default:throw new Error(`innerElementSize ${N} is not supported.`)}},c=N=>{switch(N){case 1:return"return w[row * i32(uniforms.w_shape[3]) + colIn];";case 4:return"return w[row * i32(uniforms.w_shape[3]) / 4 + colIn];";default:throw new Error(`innerElementSize ${N} is not supported.`)}},h=e?`
    let coord = vec4<i32>(batch, xRow, xCol, xCh);
    `:`
    let coord = vec4<i32>(batch, xCh, xRow, xCol);
    `,y=e?`
    let coords = vec4<i32>(
      batch,
      row / outWidth,
      row % outWidth,
      col);
    `:`
    let coords = vec4<i32>(
      batch,
      row,
      col / outWidth,
      col % outWidth);
    `,g=e?"i32(uniforms.x_shape[1])":"i32(uniforms.x_shape[2])",w=e?"i32(uniforms.x_shape[2])":"i32(uniforms.x_shape[3])",x=e?"row":"col",$=e?"col":"row",_=`
    let inChannels = i32(uniforms.w_shape[2]);
    let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
    let outRow = ${x} / outWidth;
    let outCol = ${x} % outWidth;

    let WRow = ${$} / (i32(uniforms.w_shape[1]) * inChannels);
    let WCol = ${$} / inChannels % i32(uniforms.w_shape[1]);
    let xRow = outRow * uniforms.stride[0] + uniforms.dilation[0] * WRow - uniforms.pad[0];
    let xCol = outCol * uniforms.stride[1] + uniforms.dilation[1] * WCol - uniforms.pad[1];
    let xCh = ${$} % inChannels;
    var resData = ${Te(s,d)}(0.0);
    // The bounds checking is always needed since we use it to pad zero for
    // the 'same' padding type.
    if (xRow >= 0 && xRow < ${g} && xCol >= 0 && xCol < ${w}) {
      ${h}
      let xIndex = getIndexFromCoords4D(coord, vec4<i32>(uniforms.x_shape));
      ${f(s)}
    }
    return resData;`,T=e?t&&i?`
    let col = colIn * ${s};
    ${_}`:`
    let col = colIn * ${s};
    if (row < uniforms.dim_a_outer && col < uniforms.dim_inner) {
      ${_}
    }
    return ${Te(s,d)}(0.0);`:i&&r?`
    let col = colIn * ${s};
    ${_}`:`
    let col = colIn * ${s};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${_}
    }
    return ${Te(s,d)}(0.0);`,S=e?i&&r?c(u):`
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${c(u)}
    }
    return ${Te(u,d)}(0.0);`:`
    let col = colIn * ${u};
    if (row < uniforms.dim_inner && col < uniforms.dim_a_outer) {
      ${c(u)}
    }
    return ${Te(u,d)}(0.0);`,k=Te(l,d),E=Te(e?s:u,d),C=Te(e?u:s,d),O=vt(a,k,d);return`
    fn mm_readA(batch: i32, row : i32, colIn : i32) -> ${E} {
      ${e?T:S}
    }

    fn mm_readB(batch: i32, row : i32, colIn : i32) -> ${C} {
      ${e?S:T}
    }

    fn mm_write(batch: i32, row : i32, colIn : i32, valueIn : ${k}) {
      let col = colIn * ${l};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer)
      {
      var value = valueIn;
      let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
      ${y}
      ${tc(n)}
      ${O}
      setOutputAtCoords(coords[0], coords[1], coords[2], coords[3], value);
      }
    }`},ic=(e,t,r,i,n,a,s,u,l)=>{let d=t.format==="NHWC",f=d?e[0].dims[3]:e[0].dims[1],c=r[0],h=d?r[2]:r[3],y=d?r[1]:r[2],g=d?r[3]:r[1],w=d&&(f%4===0||f%3===0)&&g%4===0,x=d?g:h*y,$=d?h*y:g,_=[8,8,1],T=i<=8?[4,1,1]:[4,4,1],S=[Math.ceil(x/_[0]/T[0]),Math.ceil($/_[1]/T[1]),Math.ceil(c/_[2]/T[2])];ue("verbose",()=>`[conv2d_mm_webgpu] dispatch = ${S}`);let k=w?d&&f%4!==0?3:4:1,E=_[1]*T[1],C=_[0]*T[0],O=Math.max(_[0]*k,_[1]),N=i%E===0,F=n%C===0,X=a%O===0,G=w?[k,4,4]:[1,1,1],L=[{type:6,data:i},{type:6,data:n},{type:6,data:a},{type:6,data:[t.pads[0],t.pads[1]]},{type:6,data:t.strides},{type:6,data:t.dilations}];xt(t,L),L.push(...K(e[0].dims,e[1].dims));let ee=["rank","rank"];s&&(L.push(...K(e[2].dims)),ee.push("rank")),L.push(...K(r));let oe=q=>{let Y=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"},{name:"pad",type:"i32",length:2},{name:"stride",type:"i32",length:2},{name:"dilation",type:"i32",length:2}];Tt(t,Y);let re=w?4:1,Q=xe(e[0].dataType),fe=`
      fn setOutputAtIndex(flatIndex : i32, value : ${w?`vec4<${Q}>`:Q}) {
        result[flatIndex] = ${w?`vec4<${Q}>`:Q}(value);
      }
      fn setOutputAtCoords(d0 : i32, d1 : i32, d2 : i32, d3 : i32, value : ${w?`vec4<${Q}>`:Q}) {
        let flatIndex = getOutputIndexFromCoords(vec4<i32>(d0, d1, d2, d3));
        setOutputAtIndex(flatIndex ${w?"/ 4":""}, value);
      }`,B=M("x",e[0].dataType,e[0].dims.length,k===3?1:k),W=M("w",e[1].dataType,e[1].dims.length,re),te=[B,W],A=j("result",e[0].dataType,r.length,re);if(s){let ne=M("bias",e[2].dataType,e[2].dims.length,re);te.push(ne),fe+=`
        fn getBiasByOutputCoords(coords : vec4<i32>) -> ${w?`vec4<${Q}>`:Q} {
          return bias[coords.${d?"w":"y"}${w?"/ 4":""}];
        }`}return`
        ${rc("uniforms.result_strides")}
        //struct Uniforms { xShape : vec4<i32>, wShape : vec4<i32>, outShape : vec4<i32>,
        //  outShapeStrides: vec3<i32>, filterDims : vec2<i32>, pad : vec2<i32>, stride : vec2<i32>,
        //  dilation : vec2<i32>, dimAOuter : i32, dimBOuter : i32, dimInner : i32 };
        ${q.registerUniforms(Y).declareVariables(...te,A)}
        ${fe}
        ${Vo(d,N,F,X,s,t,G[0],G[1],G[2],Q)}
        ${w?bn(T,_,Q,void 0,!d,O):wn(T,_,Q,void 0,!d,O,!1,void 0,u)}`};return{name:"Conv2DMatMul",shaderCache:{hint:`${t.cacheKey};${k};${w};${N};${F};${X};${E};${C};${O}`,inputDependencies:ee},getRunData:()=>({outputs:[{dims:l?l(r):r,dataType:e[0].dataType}],dispatchGroup:{x:S[0],y:S[1],z:S[2]},programUniforms:L}),getShaderSource:oe}}}),Ho,Mi,Gt,Go,Bi,Ko,nc,ac,eg=P(()=>{"use strict";J(),rt(),ie(),ae(),kt(),jn(),Ho=e=>{let t=1;for(let r=0;r<e.length;r++)t*=e[r];return t},Mi=e=>typeof e=="number"?[e,e,e]:e,Gt=(e,t)=>t<=1?e:e+(e-1)*(t-1),Go=(e,t,r,i=1)=>{let n=Gt(t,i);return Math.floor((e[0]*(r-1)-r+n)/2)},Bi=(e,t,r,i,n)=>{n==null&&(n=Go(e,t[0],i[0]));let a=[0,0,0,r];for(let s=0;s<3;s++)e[s]+2*n>=t[s]&&(a[s]=Math.trunc((e[s]-t[s]+2*n)/i[s]+1));return a},Ko=(e,t,r,i,n,a,s,u,l,d)=>{let f,c,h,y;if(e==="VALID"&&(e=0),typeof e=="number"){f={top:e,bottom:e,left:e,right:e,front:e,back:e};let g=Bi([t,r,i,1],[u,l,d],1,[n,a,s],e);c=g[0],h=g[1],y=g[2]}else if(Array.isArray(e)){if(!e.every((w,x,$)=>w===$[0]))throw Error(`Unsupported padding parameter: ${e}`);f={top:e[0],bottom:e[1],left:e[2],right:e[3],front:e[4],back:e[5]};let g=Bi([t,r,i,1],[u,l,d],1,[n,a,s],e[0]);c=g[0],h=g[1],y=g[2]}else if(e==="SAME_UPPER"){c=Math.ceil(t/n),h=Math.ceil(r/a),y=Math.ceil(i/s);let g=(c-1)*n+u-t,w=(h-1)*a+l-r,x=(y-1)*s+d-i,$=Math.floor(g/2),_=g-$,T=Math.floor(w/2),S=w-T,k=Math.floor(x/2),E=x-k;f={top:T,bottom:S,left:k,right:E,front:$,back:_}}else throw Error(`Unknown padding parameter: ${e}`);return{padInfo:f,outDepth:c,outHeight:h,outWidth:y}},nc=(e,t,r,i,n,a=!1,s="channelsLast")=>{let u,l,d,f,c;if(s==="channelsLast")[u,l,d,f,c]=e;else if(s==="channelsFirst")[u,c,l,d,f]=e;else throw new Error(`Unknown dataFormat ${s}`);let[h,,y,g,w]=t,[x,$,_]=Mi(r),[T,S,k]=Mi(i),E=Gt(y,T),C=Gt(g,S),O=Gt(w,k),{padInfo:N,outDepth:F,outHeight:X,outWidth:G}=Ko(n,l,d,f,x,$,_,E,C,O),L=a?h*c:h,ee=[0,0,0,0,0];return s==="channelsFirst"?ee=[u,L,F,X,G]:s==="channelsLast"&&(ee=[u,F,X,G,L]),{batchSize:u,dataFormat:s,inDepth:l,inHeight:d,inWidth:f,inChannels:c,outDepth:F,outHeight:X,outWidth:G,outChannels:L,padInfo:N,strideDepth:x,strideHeight:$,strideWidth:_,filterDepth:y,filterHeight:g,filterWidth:w,effectiveFilterDepth:E,effectiveFilterHeight:C,effectiveFilterWidth:O,dilationDepth:T,dilationHeight:S,dilationWidth:k,inShape:e,outShape:ee,filterShape:t}},ac=(e,t,r,i,n,a)=>{let s=a==="channelsLast",u=s?e[0].dims[3]:e[0].dims[1],l=!1,d=[64,1,1],f={x:r.map((_,T)=>T)},c=[Math.ceil(Ho(f.x.map(_=>r[_]))/d[0]),1,1];ue("verbose",()=>`[conv3d_naive_webgpu] dispatch = ${c}`);let h=l?s&&u%4!==0?3:4:1,y=z.size(r),g=[{type:12,data:y},{type:12,data:i},{type:12,data:n},{type:12,data:t.strides},{type:12,data:t.dilations}];xt(t,g),g.push(...K(e[0].dims,e[1].dims));let w=["rank","rank"],x=e.length===3;x&&(g.push(...K(e[2].dims)),w.push("rank")),g.push(...K(r));let $=_=>{let T=[{name:"output_size",type:"u32"},{name:"filter_dims",type:"u32",length:i.length},{name:"pads",type:"u32",length:n.length},{name:"strides",type:"u32",length:t.strides.length},{name:"dilations",type:"u32",length:t.dilations.length}];Tt(t,T);let S=l?4:1,k=xe(e[0].dataType),E=M("x",e[0].dataType,e[0].dims.length,h===3?1:h),C=M("W",e[1].dataType,e[1].dims.length,S),O=[E,C],N=j("result",e[0].dataType,r.length,S),F="";if(x){let L=M("bias",e[2].dataType,e[2].dims.length,S);O.push(L),F+=`
        fn getBiasByOutputCoords(coords : array<u32, 5>) -> ${l?`vec4<${k}>`:k} {
          return bias[${s?V("coords",4,5):V("coords",1,5)}${l?"/ 4":""}];
        }`}let X=Te(h,k),G=vt(t,X,k);return`
            ${F}
            fn getX(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${E.getByIndices("aIndices")};
            }
            fn getW(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${C.getByIndices("aIndices")};
            }
          ${_.registerUniforms(T).declareVariables(...O,N)}
          ${_.mainStart()}
          ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
              let coords = ${N.offsetToIndices("global_idx")};
              let batch = ${V("coords",0,E.rank)};
              let d2 = ${s?V("coords",E.rank-1,E.rank):V("coords",1,E.rank)};
              let xFRCCorner = vec3<u32>(${s?V("coords",1,E.rank):V("coords",2,E.rank)},
              ${s?V("coords",2,E.rank):V("coords",3,E.rank)},
              ${s?V("coords",3,E.rank):V("coords",4,E.rank)}) * uniforms.strides - uniforms.pads;
              let xFCorner = xFRCCorner.x;
              let xRCorner = xFRCCorner.y;
              let xCCorner = xFRCCorner.z;
              let xShapeY = ${s?V("uniforms.x_shape",1,E.rank):V("uniforms.x_shape",2,E.rank)};
              let xShapeZ = ${s?V("uniforms.x_shape",2,E.rank):V("uniforms.x_shape",3,E.rank)};
              let xShapeW = ${s?V("uniforms.x_shape",3,E.rank):V("uniforms.x_shape",4,E.rank)};
              let xShapeU = ${s?V("uniforms.x_shape",4,E.rank):V("uniforms.x_shape",1,E.rank)};
              let inputDepthNearestVec4 = (xShapeU / 4) * 4;
              let inputDepthVec4Remainder = xShapeU % 4;

              var value = 0.0;
              for (var wF = 0u; wF < uniforms.filter_dims[0]; wF++) {
                let xF = xFCorner + wF * uniforms.dilations[0];
                if (xF < 0 || xF >= xShapeY) {
                  continue;
                }

                for (var wR = 0u; wR < uniforms.filter_dims[1]; wR++) {
                  let xR = xRCorner + wR * uniforms.dilations[1];
                  if (xR < 0 || xR >= xShapeZ) {
                    continue;
                  }

                  for (var wC = 0u; wC < uniforms.filter_dims[2]; wC++) {
                    let xC = xCCorner + wC * uniforms.dilations[2];
                    if (xC < 0 || xC >= xShapeW) {
                      continue;
                    }

                    for (var d1 = 0u; d1 < inputDepthNearestVec4; d1 += 4) {
                      ${s?`let xValues = vec4<f32>(
                               getX(batch, xF, xR, xC, d1),
                               getX(batch, xF, xR, xC, d1 + 1),
                               getX(batch, xF, xR, xC, d1 + 2),
                               getX(batch, xF, xR, xC, d1 + 3));
                            `:`let xValues = vec4<f32>(
                               getX(batch, d1, xF, xR, xC),
                               getX(batch, d1 + 1, xF, xR, xC),
                               getX(batch, d1 + 2, xF, xR, xC),
                               getX(batch, d1 + 3, xF, xR, xC));
                            `}
                            let wValues = vec4<f32>(
                              getW(d2, d1, wF, wR, wC),
                              getW(d2, d1 + 1, wF, wR, wC),
                              getW(d2, d1 + 2, wF, wR, wC),
                              getW(d2, d1 + 3, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                    if (inputDepthVec4Remainder == 1) {
                        ${s?`value += getX(batch, xF, xR, xC, inputDepthNearestVec4)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`:`value += getX(batch, inputDepthNearestVec4, xF, xR, xC)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`}
                    } else if (inputDepthVec4Remainder == 2) {
                      ${s?`let xValues = vec2<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1));
                      `:`let xValues = vec2<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC));
                    `}
                    let wValues = vec2<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC));
                      value += dot(xValues, wValues);
                    } else if (inputDepthVec4Remainder == 3) {
                      ${s?`let xValues = vec3<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 2));
                      `:`let xValues = vec3<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 2, xF, xR, xC));
                    `}
                    let wValues = vec3<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 2, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                  }
                }
              }
              ${x?"value = value + getBiasByOutputCoords(coords)":""};
              ${G}
              result[global_idx] = f32(value);
          }`};return{name:"Conv3DNaive",shaderCache:{hint:`${t.cacheKey};${s};${h};${x}`,inputDependencies:w},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:c[0],y:c[1],z:c[2]},programUniforms:g}),getShaderSource:$}}}),sc,oc,tg=P(()=>{"use strict";J(),ie(),ae(),kt(),sc=(e,t,r,i)=>{let n=e.length>2,a=n?"value += b[output_channel];":"",s=e[0].dims,u=e[1].dims,l=t.format==="NHWC",d=l?r[3]:r[1],f=d/t.group,c=l&&f>=4?_e(d):1,h=z.size(r)/c,y=[{type:12,data:h},{type:12,data:t.dilations},{type:12,data:[t.strides[0],t.strides[1]]},{type:12,data:[t.pads[0],t.pads[1]]},{type:12,data:f}];xt(t,y),y.push(...K(s,[u[0],u[1],u[2],u[3]/c]));let g=n?["rank","rank","rank"]:["rank","rank"];y.push(...K([r[0],r[1],r[2],r[3]/c]));let w=x=>{let $=j("output",e[0].dataType,r.length,c),_=xe($.type.tensor),T=vt(t,$.type.value,_),S=M("x",e[0].dataType,s.length),k=M("w",e[1].dataType,u.length,c),E=[S,k];n&&E.push(M("b",e[2].dataType,e[2].dims,c));let C=[{name:"output_size",type:"u32"},{name:"dilations",type:"u32",length:t.dilations.length},{name:"strides",type:"u32",length:2},{name:"pads",type:"u32",length:2},{name:"output_channels_per_group",type:"u32"}];Tt(t,C);let O=l?`
      for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[0]; wHeight++) {
        let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

        if (xHeight < 0u || xHeight >= uniforms.x_shape[1]) {
          continue;
        }

        for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[1]; wWidth++) {
          let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
          if (xWidth < 0u || xWidth >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[2]; wInChannel++) {
            let input_channel = in_channel_offset + wInChannel;
            let xVal = ${S.get("batch","xHeight","xWidth","input_channel")};
            let wVal = ${k.get("wHeight","wWidth","wInChannel","output_channel")};
            value += xVal * wVal;
          }
        }
      }
      `:`
      for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[1]; wInChannel++) {
        let input_channel = in_channel_offset + wInChannel;
        for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[2]; wHeight++) {
          let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

          if (xHeight < 0u || xHeight >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[3]; wWidth++) {
            let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
            if (xWidth < 0u || xWidth >= uniforms.x_shape[3]) {
              continue;
            }

            let xVal = ${S.get("batch","input_channel","xHeight","xWidth")};
            let wVal = ${k.get("output_channel","wInChannel","wHeight","wWidth")};
            value += xVal * wVal;
          }
        }
      }
      `;return`
  ${x.registerUniforms(C).declareVariables(...E,$)}

  ${x.mainStart()}
    ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let outputIndices = ${$.offsetToIndices("global_idx")};
    let batch: u32 = outputIndices[0];
    let output_channel: u32 = outputIndices[${l?3:1}];
    let xRCCorner: vec2<u32> = vec2<u32>(outputIndices[${l?1:2}], outputIndices[${l?2:3}]) * uniforms.strides - uniforms.pads;
    let group_id: u32 = output_channel * ${c} / uniforms.output_channels_per_group;
    var in_channel_offset = group_id * uniforms.w_shape[${l?2:1}];

    var value: ${$.type.value} = ${$.type.value}(0);
    ${O}
    ${a}
    ${T}
    ${$.setByOffset("global_idx","value")}
  }`};return{name:"GroupedConv",shaderCache:{hint:`${t.cacheKey}_${c}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:y}),getShaderSource:w}},oc=(e,t,r,i)=>{let n=e.length>2,a=_e(r[3]),s=_e(r[2]),u=z.size(r)/a/s,l=[e[0].dims[0],e[0].dims[1],e[0].dims[2],e[0].dims[3]/a],d=[e[1].dims[0],e[1].dims[1],e[1].dims[2],e[1].dims[3]/a],f=[r[0],r[1],r[2],r[3]/a],c=[{type:12,data:u},{type:6,data:[t.strides[0],t.strides[1]]},{type:6,data:[t.pads[0],t.pads[1]]}];xt(t,c),c.push(...K(l,d,f));let h=(s-1)*t.strides[1]+d[1],y=g=>{let w=j("output",e[0].dataType,f.length,a),x=xe(w.type.tensor),$=vt(t,w.type.value,x),_=M("x",e[0].dataType,l.length,a),T=M("w",e[1].dataType,d.length,a),S=[_,T];n&&S.push(M("b",e[2].dataType,e[2].dims,a));let k=n?"value += b[output_channel];":"",E=[{name:"output_size",type:"u32"},{name:"strides",type:"i32",length:2},{name:"pads",type:"i32",length:2}];return Tt(t,E),`
  ${g.registerUniforms(E).declareVariables(...S,w)}
  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let width0 = uniforms.output_shape[3];
    let output_channel = global_idx % width0;
    var index1 = global_idx / width0;
    let width1 = uniforms.output_shape[2] / ${s}u;
    let col = (index1 % width1) * ${s}u;
    index1 = index1 / width1;
    let row = index1 % uniforms.output_shape[1];
    let batch = index1 / uniforms.output_shape[1];

    let x_corner = vec2<i32>(i32(row), i32(col)) * uniforms.strides - uniforms.pads;

    var x_vals: array<${_.type.value}, ${h}>;
    var values: array<${w.type.value}, ${s}>;
    let input_channel = output_channel;
    // Use constant instead of uniform can give better performance for w's height/width.
    for (var w_height: u32 = 0u; w_height < ${d[0]}; w_height++) {
      let x_height = x_corner.x + i32(w_height);
      if (x_height >= 0 && u32(x_height) < uniforms.x_shape[1]) {
        for (var i = 0; i < ${h}; i++) {
          let x_width = x_corner.y + i;
          if (x_width >= 0 && u32(x_width) < uniforms.x_shape[2]) {
            x_vals[i] = ${_.get("batch","u32(x_height)","u32(x_width)","input_channel")};
          } else {
            x_vals[i] = ${_.type.value}(0);
          }
        }
        for (var w_width: u32 = 0u; w_width < ${d[1]}; w_width++) {
          let w_val = ${T.get("w_height","w_width","0","output_channel")};
          for (var i = 0u; i < ${s}u; i++) {
            values[i] = fma(x_vals[i * u32(uniforms.strides[1]) + w_width], w_val, values[i]);
          }
        }
      }
    }

    for (var i = 0u; i < ${s}u; i++) {
      var value = values[i];
      ${k}
      ${$}
      ${w.set("batch","row","col + i","output_channel","value")};
    }
  }`};return{name:"GroupedConv-Vectorize",shaderCache:{hint:`${t.cacheKey};${a};${s};${h};${d[0]};${d[1]}`,inputDependencies:n?["rank","rank","type"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:c}),getShaderSource:y}}}),Xo,kr,Zo,Ir,$n,Ni,Qo,Yo,vn,rg=P(()=>{"use strict";ie(),Jm(),eg(),Gn(),tg(),kt(),Hn(),ft(),Xo=(e,t,r,i,n,a)=>{let s=e[0],u=e.slice(a?1:2,a?3:4),l=u.length,d=t[0],f=t.slice(2).map((h,y)=>h+(h-1)*(r[y]-1)),c=u.map((h,y)=>h+i[y]+i[y+l]).map((h,y)=>Math.floor((h-f[y]+n[y])/n[y]));return c.splice(0,0,s),c.splice(a?3:1,0,d),c},kr=[2,3,1,0],Zo=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length>5)throw new Error("greater than 5D is not supported");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[1]*t.group;if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");if(e.length===3&&(e[2].dims.length!==1||e[1].dims[0]!==e[2].dims[0]))throw new Error("invalid bias");let n=e[0].dims.length-2;if(t.dilations.length!==n)throw new Error(`dilations should be ${n}D`);if(t.strides.length!==n)throw new Error(`strides should be ${n}D`);if(t.pads.length!==n*2)throw new Error(`pads should be ${n*2}D`);if(t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape")},Ir=(e,t)=>{let r=e.kernelShape.slice();r.length<t[1].dims.length-2&&r.push(...Array(t[1].dims.length-2-r.length).fill(0));for(let a=2;a<t[1].dims.length;++a)r[a-2]===0&&(r[a-2]=t[1].dims[a]);let i=e.pads.slice();Dr.adjustPadsBasedOnAutoPad(t[0].dims,e.strides,e.dilations,r,i,e.format==="NHWC",e.autoPad);let n=Object.assign({},e);return Object.assign(n,{kernelShape:r,pads:i}),n},$n=e=>{let t=Fn(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],n=e.dilations,a=e.group,s=e.kernel_shape,u=e.pads,l=e.strides,d=e.w_is_const();return{autoPad:i,format:r,dilations:n,group:a,kernelShape:s,pads:u,strides:l,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},Ni=(e,t,r,i)=>{let n=r.format==="NHWC",a=Xo(t[0].dims,t[1].dims,r.dilations,r.pads,r.strides,n);if(r.group!==1){let E=[t[0]];if(n){let C=e.kernelCustomData.wT??e.compute(Oe(t[1],kr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=C),E.push(C)}else E.push(t[1]);t.length===3&&E.push(t[2]),!e.adapterInfo.isArchitecture("ampere")&&n&&t[1].dims[0]===r.group&&t[1].dims[1]===1&&r.dilations[0]===1&&r.dilations[1]===1?e.compute(oc(E,r,a,i),{inputs:E}):e.compute(sc(E,r,a,i),{inputs:E});return}let s=t.length===3,u=t[0].dims[n?1:2],l=t[0].dims[n?2:3],d=t[0].dims[n?3:1],f=t[1].dims[2],c=t[1].dims[3],h=a[n?1:2],y=a[n?2:3],g=a[n?3:1],w=n&&f===u&&c===l&&r.pads[0]===0&&r.pads[1]===0;if(w||f===1&&c===1&&r.dilations[0]===1&&r.dilations[1]===1&&r.strides[0]===1&&r.strides[1]===1&&r.pads[0]===0&&r.pads[1]===0){let E=a[0],C,O,N,F=[];if(n){let L=e.kernelCustomData.wT??e.compute(Oe(t[1],kr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];if(r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=L),w){let ee=u*l*d;C=t[0].reshape([1,E,ee]),O=L.reshape([1,ee,g]),N=[1,E,g]}else C=t[0].reshape([E,u*l,d]),O=L.reshape([1,d,g]),N=[E,h*y,g];F.push(C),F.push(O)}else C=t[0].reshape([E,d,u*l]),O=t[1].reshape([1,g,d]),N=[E,g,h*y],F.push(O),F.push(C);s&&F.push(t[2]);let X=N[2],G=F[0].dims[F[0].dims.length-1];X<8&&G<8?e.compute(Vn(F,r,a,N,n,i),{inputs:F}):e.compute(Lr(F,r,a,N,n,i),{inputs:F});return}let x=!0,$=e.kernelCustomData.wT??e.compute(Oe(t[1],kr),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=$);let _=[t[0],$];s&&_.push(t[2]);let T=n?h*y:g,S=n?g:h*y,k=f*c*d;e.compute(ic(_,r,a,T,S,k,s,x,i),{inputs:_})},Qo=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let n=[0,t.pads[0],0,t.pads[1]],a=[1].concat(t.strides),s=[1].concat(t.dilations),u=[1].concat(t.kernelShape),l=Ir({...t,pads:n,strides:a,dilations:s,kernelShape:u},i);Ni(e,i,l,d=>r?[d[0],d[2],d[3]]:[d[0],d[1],d[3]])},Yo=(e,t,r)=>{let i=r.format==="NHWC"?"channelsLast":"channelsFirst",n=Ir(r,t),a=r.autoPad==="NOTSET"?r.pads:r.autoPad,s=nc(t[0].dims,t[1].dims,r.strides,r.dilations,a,!1,i);e.compute(ac(t,n,s.outShape,[s.filterDepth,s.filterHeight,s.filterWidth],[s.padInfo.front,s.padInfo.top,s.padInfo.left],i))},vn=(e,t)=>{if(Zo(e.inputs,t),e.inputs[0].dims.length===3)Qo(e,t);else if(e.inputs[0].dims.length===5)Yo(e,e.inputs,t);else{let r=Ir(t,e.inputs);Ni(e,e.inputs,r)}}}),uc,ig=P(()=>{"use strict";J(),rt(),ie(),ae(),uc=(e,t,r)=>{let i=e.length>2,n=t.outputShape,a=t.format==="NHWC",s=t.group,u=e[1].dims,l=u[2]/s,d=u[3],f=a?_e(l):1,c=a&&d===1&&l>=4,h=c?Math.floor(l/4)*4:Math.floor(l/f)*f,y=l-h,g=a?_e(d):1,w=a?d===1?f:g:1,x=z.size(n)/g,$=[Math.ceil(x/64),1,1];ue("verbose",()=>`[conv2d_backprop_webgpu] dispatch = ${$}`);let _=["rank","rank"],T=[t.strides[0],t.strides[1]],S=[t.kernelShape[a?1:2],t.kernelShape[a?2:3]],k=[t.dilations[0],t.dilations[1]],E=[S[0]+(t.dilations[0]<=1?0:(t.kernelShape[a?1:2]-1)*(t.dilations[0]-1)),S[1]+(t.dilations[1]<=1?0:(t.kernelShape[a?2:3]-1)*(t.dilations[1]-1))],C=[E[0]-1-Math.floor((t.pads[0]+t.pads[2])/2),E[1]-1-Math.floor((t.pads[1]+t.pads[3])/2)],O=[{type:12,data:x},{type:12,data:T},{type:12,data:S},{type:12,data:k},{type:12,data:E},{type:6,data:C},{type:12,data:h},{type:12,data:l},{type:12,data:d},...K(e[0].dims,e[1].dims)];i&&(O.push(...K(e[2].dims)),_.push("rank")),O.push(...K(n));let N=F=>{let X=[{name:"output_size",type:"u32"},{name:"strides",type:"u32",length:T.length},{name:"filter_dims",type:"u32",length:S.length},{name:"dilations",type:"u32",length:S.length},{name:"effective_filter_dims",type:"u32",length:E.length},{name:"pads",type:"i32",length:C.length},{name:"input_channels_per_group_int",type:"u32"},{name:"input_channels_per_group",type:"u32"},{name:"output_channels_per_group",type:"u32"}],G=xe(e[0].dataType),L=a?1:2,ee=a?2:3,oe=a?3:1,q=M("W",e[1].dataType,e[1].dims.length,w),Y=M("Dy",e[0].dataType,e[0].dims.length,f),re=[Y,q];i&&re.push(M("bias",e[2].dataType,[n[oe]].length,g));let Q=j("result",e[0].dataType,n.length,g),fe=()=>{let te="";if(c)f===4?te+=`
        let xValue = ${Y.getByOffset("x_offset")};
        let wValue = ${q.getByOffset("w_offset")};
        dotProd = dotProd + dot(xValue, wValue);
        x_offset += 1u;
        w_offset += 1u;`:f===2?te+=`
          dotProd = dotProd + dot(vec4<${G}>(${Y.getByOffset("x_offset")}, ${Y.getByOffset("x_offset + 1u")}), vec4<${G}>(${q.getByOffset("w_offset")}, ${q.getByOffset("w_offset + 1u")}));
          x_offset += 2u;
          w_offset += 2u;`:f===1&&(te+=`
          dotProd = dotProd + dot(vec4<${G}>(${Y.getByOffset("x_offset")}, ${Y.getByOffset("x_offset + 1u")}, ${Y.getByOffset("x_offset + 2u")}, ${Y.getByOffset("x_offset + 3u")}), vec4<${G}>(${q.getByOffset("w_offset")}, ${q.getByOffset("w_offset + 1u")}, ${q.getByOffset("w_offset + 2u")}, ${q.getByOffset("w_offset + 3u")}));
          x_offset += 4u;
          w_offset += 4u;`);else if(te+=`
                  let xValue = ${a?Y.getByOffset(`${Y.indicesToOffset(`${Y.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${f}`):Y.get("batch","inputChannel","idyR","idyC")};
        `,f===1)te+=`
          let w_offset = ${q.indicesToOffset(`${q.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel, wOutChannel)`)};
          let wValue = ${q.getByOffset(`w_offset / ${w}`)};
          dotProd = dotProd + xValue * wValue;`;else for(let A=0;A<f;A++)te+=`
            let wValue${A} = ${q.getByOffset(`${q.indicesToOffset(`${q.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel + ${A}, wOutChannel)`)} / ${w}`)};
            dotProd = dotProd + xValue[${A}] * wValue${A};`;return te},B=()=>{if(y===0)return"";if(!c)throw new Error(`packInputAs4 ${c} is not true.`);let te="";if(f===1){te+="dotProd = dotProd";for(let A=0;A<y;A++)te+=`
            + ${Y.getByOffset(`x_offset + ${A}`)} * ${q.getByOffset(`w_offset + ${A}`)}`;te+=";"}else if(f===2){if(y!==2)throw new Error(`Invalid inputChannelsRemainder ${y}.`);te+=`
          let xValue = ${Y.getByOffset("x_offset")};
          let wValue = ${q.getByOffset("w_offset")};
          dotProd = dotProd + dot(xValue, wValue);`}return te},W=`
            let outputIndices = ${Q.offsetToIndices(`global_idx * ${g}`)};
            let batch = ${Q.indicesGet("outputIndices",0)};
            let d1 = ${Q.indicesGet("outputIndices",oe)};
            let r = ${Q.indicesGet("outputIndices",L)};
            let c = ${Q.indicesGet("outputIndices",ee)};
            let dyCorner = vec2<i32>(i32(r), i32(c)) - uniforms.pads;
            let dyRCorner = dyCorner.x;
            let dyCCorner = dyCorner.y;
            let groupId = d1 / uniforms.output_channels_per_group;
            let wOutChannel = d1 - groupId * uniforms.output_channels_per_group;
            // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
            // ? = to be determined. : = across all values in that axis.
            var dotProd = ${Q.type.value}(0.0);
            var wR: u32 = 0;
            if (uniforms.dilations.x == 1) {
              // Minimum wR >= 0 that satisfies (dyRCorner + wR) % (uniforms.strides.x) == 0
              wR = u32(((dyRCorner + i32(uniforms.strides.x) - 1) / i32(uniforms.strides.x)) * i32(uniforms.strides.x) - dyRCorner);
            }
            for (; wR < uniforms.effective_filter_dims.x; wR = wR + 1) {
              if (wR % uniforms.dilations.x != 0) {
                continue;
              }
              let dyR = (${G}(dyRCorner) + ${G}(wR)) / ${G}(uniforms.strides[0]);
              let wRPerm = uniforms.filter_dims.x - 1 - wR / uniforms.dilations.x;
              if (dyR < 0.0 || dyR >= ${G}(uniforms.Dy_shape[${L}]) || fract(dyR) > 0.0 ||
                  wRPerm < 0) {
                continue;
              }
              let idyR: u32 = u32(dyR);
              var wC: u32 = 0;
              if (uniforms.dilations.y == 1) {
                // Minimum wC >= 0 that satisfies (dyCCorner + wC) % (uniforms.strides.y) == 0
                wC = u32(((dyCCorner + i32(uniforms.strides.y) - 1) / i32(uniforms.strides.y)) * i32(uniforms.strides.y) - dyCCorner);
              }
              for (; wC < uniforms.effective_filter_dims.y; wC = wC + 1) {
                if (wC % uniforms.dilations.y != 0) {
                  continue;
                }
                let dyC = (${G}(dyCCorner) + ${G}(wC)) / ${G}(uniforms.strides.y);
                let wCPerm = uniforms.filter_dims.y - 1 - wC / uniforms.dilations.y;
                if (dyC < 0.0 || dyC >= ${G}(uniforms.Dy_shape[${ee}]) ||
                    fract(dyC) > 0.0 || wCPerm < 0) {
                  continue;
                }
                let idyC: u32 = u32(dyC);
                var inputChannel = groupId * uniforms.input_channels_per_group;
                ${c?`
                var x_offset = ${Y.indicesToOffset(`${Y.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${f};
                var w_offset = ${q.indicesToOffset(`${q.type.indices}(wRPerm, wCPerm, inputChannel, wOutChannel)`)} / ${w};
                  `:""}
                for (var d2: u32 = 0; d2 < uniforms.input_channels_per_group_int; d2 = d2 + ${c?4:f}) {
                  ${fe()}
                  inputChannel = inputChannel + ${c?4:f};
                }
                ${B()}
                wC = wC + uniforms.strides.y - 1;
              }
              wR = wR + uniforms.strides[0] - 1;
            }
            let value = dotProd${i?` + bias[d1 / ${g}]`:""};
            ${Q.setByOffset("global_idx","value")};
          `;return`
    ${F.registerUniforms(X).declareVariables(...re,Q)}
      ${F.mainStart()}
      ${F.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")};
    ${W}}`};return{name:"ConvTranspose2D",shaderCache:{hint:`${t.cacheKey};${f}${w}${g}${c}${y}`,inputDependencies:_},getRunData:()=>({dispatchGroup:{x:$[0],y:$[1],z:$[2]},outputs:[{dims:r?r(n):n,dataType:e[0].dataType}],programUniforms:O}),getShaderSource:N}}}),Jo,eu,tu,Di,lc,ru,Pi,iu,dc,ng=P(()=>{"use strict";ig(),kt(),ft(),Jo=(e,t,r,i,n,a)=>(e-1)*t+r+(i-1)*n+1-a,eu=(e,t,r,i,n)=>{let a=Math.floor(e/2);t==="SAME_UPPER"?(r[i]=a,r[n]=e-a):t==="SAME_LOWER"&&(r[i]=e-a,r[n]=a)},tu=(e,t,r,i,n,a,s,u,l,d)=>{let f=e.length-2,c=d.length===0;l.length<f&&l.push(...Array(f-l.length).fill(0));let h=e[0],y=t[u?3:1]*n;for(let g=0,w=e.length-f-(u?1:0);g<f;++g,++w){let x=e[w],$=c?x*s[g]:d[g],_=Jo(x,s[g],a[g],t[w],r[g],$);eu(_,i,a,g,g+f),c&&d.push(s[g]*(x-1)+l[g]+(t[w]-1)*r[g]+1-a[g]-a[g+f])}d.splice(0,0,h),d.splice(u?3:1,0,y)},Di=(e,t)=>{let r=e.kernelShape.slice();if(e.kernelShape.length===0||e.kernelShape.reduce((c,h)=>c*h,1)===0){r.length=0;for(let c=2;c<t[1].dims.length;++c)r.push(t[1].dims[c])}let i=e.format==="NHWC";r.splice(0,0,t[1].dims[0]),r.splice(i?3:1,0,t[1].dims[1]);let n=e.pads.slice(),a=e.outputShape.slice(),s=e.outputPadding.slice(),u=t[0].dims,l=e.dilations.slice();if(l.reduce((c,h)=>c+h,0)===0){let c=t[0].dims.length-2;l=new Array(c).fill(1)}let d=e.strides.slice();if(d.reduce((c,h)=>c+h,0)===0){let c=t[0].dims.length-2;d=new Array(c).fill(1)}tu(u,r,l,e.autoPad,e.group,n,d,i,s,a);let f=Object.assign({},e);return Object.assign(f,{kernelShape:r,pads:n,outputPadding:s,outputShape:a,dilations:l,strides:d}),f},lc=e=>{let t=Fn(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][typeof e.autoPad>"u"?0:e.autoPad],n=e.dilations,a=e.group,s=e.kernelShape,u=e.pads,l=e.strides,d=e.wIsConst(),f=e.outputPadding,c=e.outputShape;return{autoPad:i,format:r,dilations:n,group:a,kernelShape:s,outputPadding:f,outputShape:c,pads:u,strides:l,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},ru=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length!==4&&e[0].dims.length!==3)throw new Error("currently only support 2-dimensional conv");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[0];if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");let n=e[1].dims[1]*t.group;if(e.length===3&&(e[2].dims.length!==1||e[2].dims[0]!==n))throw new Error("invalid bias");let a=e[0].dims.length-2;if(t.dilations.reduce((s,u)=>s+u,0)>0&&t.dilations.length!==a)throw new Error(`dilations should be ${a}D`);if(t.strides.reduce((s,u)=>s+u,0)>0&&t.strides.length!==a)throw new Error(`strides should be ${a}D`);if(t.pads.reduce((s,u)=>s+u,0)>0&&t.pads.length!==a*2)throw new Error(`pads should be ${a*2}D`);if(t.outputPadding.length!==a&&t.outputPadding.length!==0)throw new Error(`output_padding should be ${a}D`);if(t.kernelShape.reduce((s,u)=>s+u,0)>0&&t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape");if(t.outputShape.length!==0&&t.outputShape.length!==e[0].dims.length-2)throw new Error("invalid output shape")},Pi=(e,t,r,i)=>{let n=e.kernelCustomData.wT??e.compute(Oe(t[1],[2,3,0,1]),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=n);let a=[t[0],n];t.length===3&&a.push(t[2]),e.compute(uc(a,r,i),{inputs:a})},iu=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let n=t.kernelShape;(n.length===0||n[0]===0)&&(n=[e.inputs[1].dims[2]]);let a=t.dilations;(a.length===0||a[0]===0)&&(a=[1]);let s=t.strides;(s.length===0||s[0]===0)&&(s=[1]);let u=t.pads;u.length===0&&(u=[0,0]),u=[0,u[0],0,u[1]],s=[1].concat(s),a=[1].concat(a),n=[1].concat(n);let l=t.outputPadding;l=[0].concat(l);let d=Di({...t,pads:u,strides:s,dilations:a,kernelShape:n,outputPadding:l},i);Pi(e,i,d,f=>r?[f[0],f[2],f[3]]:[f[0],f[1],f[3]])},dc=(e,t)=>{if(ru(e.inputs,t),e.inputs[0].dims.length===3)iu(e,t);else{let r=Di(t,e.inputs);Pi(e,e.inputs,r)}}}),nu,pc,cc,ag=P(()=>{"use strict";J(),ie(),we(),ae(),nu=(e,t,r,i)=>{let n=z.size(t),a=t.length,s=M("input",e,a),u=j("output",e,a),l=r.dataType===6?r.getInt32Array()[0]:Number(r.getBigInt64Array()[0]),d=z.normalizeAxis(l,a),f=c=>{let h=` i32(${s.indicesGet("inputIndices","uniforms.axis")}) `,y=V("uniforms.input_shape","uniforms.axis",a),g=i.reverse?h+(i.exclusive?" + 1":""):"0",w=i.reverse?y:h+(i.exclusive?"":" + 1");return`
                ${c.registerUniform("outputSize","u32").registerUniform("axis","u32").declareVariables(s,u)}
                ${c.mainStart()}
                  ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
                  var inputIndices = ${u.offsetToIndices("global_idx")};
                  var sum = ${u.type.value}(0);
                  let first : i32 = ${g};
                  let last : i32 = ${w};
                  for (var i : i32 = first; i < last; i++) {
                    ${s.indicesSet("inputIndices","uniforms.axis","u32(i)")};
                    sum = sum + ${s.getByIndices("inputIndices")};
                  }
                  ${u.setByOffset("global_idx","sum")};
                }`};return{name:"CumSum",shaderCache:{hint:i.cacheKey,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:t,dataType:e}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:[{type:12,data:n},{type:12,data:d},...K(t,t)]}),getShaderSource:f}},pc=(e,t)=>{let r=e.inputs[0].dims,i=e.inputs[0].dataType,n=e.inputs[1];e.compute(nu(i,r,n,t),{inputs:[0]})},cc=e=>{let t=e.exclusive===1,r=e.reverse===1;return pe({exclusive:t,reverse:r})}}),au,su,ou,fc,hc,sg=P(()=>{"use strict";J(),ie(),we(),ae(),au=e=>{if(!e||e.length!==1)throw new Error("DepthToSpace requires 1 input.");if(e[0].dims.length!==4)throw new Error("DepthToSpace requires 4D input.")},su=(e,t,r,i)=>{let n=[];n.push(`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`);for(let a=0;a<t;++a)n.push(r.indicesSet("a",e[a],`i[${a}]`));return n.push("return a;}"),n.join(`
`)},ou=(e,t)=>{let r,i,n,a,s,u,l=t.format==="NHWC",d=t.blocksize,f=t.mode==="DCR";l?([r,i,n,a]=e.dims,s=f?[r,i,n,d,d,a/d**2]:[r,i,n,a/d**2,d,d],u=f?[0,1,3,2,4,5]:[0,1,4,2,5,3]):([r,i,n,a]=[e.dims[0],e.dims[2],e.dims[3],e.dims[1]],s=f?[r,d,d,a/d**2,i,n]:[r,a/d**2,d,d,i,n],u=f?[0,3,4,1,5,2]:[0,1,4,2,5,3]);let c=e.reshape(s),h=c.dims.length,y=e.dataType,g=M("a",y,h),w=j("output",y,h),x=$=>`
  ${$.registerUniform("output_size","u32").declareVariables(g,w)}

  ${su(u,h,g,w)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${w.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${w.setByOffset("global_idx",g.getByIndices("aIndices"))}
  }`;return{name:"DepthToSpace",shaderCache:{hint:`${e.dims};${t.blocksize};${t.mode}`,inputDependencies:["rank"]},getRunData:$=>{let _=l?[r,i*d,n*d,a/d**2]:[r,a/d**2,i*d,n*d],T=z.size(_),S=c.dims,k=z.sortBasedOnPerm(S,u);return{outputs:[{dims:_,dataType:$[0].dataType}],dispatchGroup:{x:Math.ceil(T/64)},programUniforms:[{type:12,data:T},...K(S,k)]}},getShaderSource:x}},fc=(e,t)=>{au(e.inputs),e.compute(ou(e.inputs[0],t))},hc=e=>pe({blocksize:e.blocksize,mode:e.mode,format:e.format})}),Er,Kt,Li,uu,lu,du,pu,Ui,cu,mc,gc,og=P(()=>{"use strict";J(),ie(),we(),ae(),Er="[a-zA-Z]|\\.\\.\\.",Kt="("+Er+")+",Li="^"+Kt+"$",uu="("+Kt+",)*"+Kt,lu="^"+uu+"$",du=class{constructor(e=-1){this.symbolToIndices=new Map,this.inputIndex=e}addSymbol(e,t){let r=this.symbolToIndices.get(e);r===void 0?r=[t]:r.push(t),this.symbolToIndices.set(e,r)}},pu=class{constructor(e,t){this.equation=t,this.hasEllipsis=!1,this.symbolToInfo=new Map,this.lhs=new Array,this.outputDims=[];let[r,i]=t.includes("->")?t.split("->",2):[t,""];if(!r.match(RegExp(lu)))throw new Error("Invalid LHS term");if(r.split(",").forEach((n,a)=>{let s=e[a].dims.slice();if(!n.match(RegExp(Li)))throw new Error("Invalid LHS term");let u=this.processTerm(n,!0,s,a);this.lhs.push(u)}),i==="")i+=[...this.symbolToInfo.entries()].filter(([n,a])=>a.count===1||n==="...").map(([n])=>n).join("");else if(!i.match(RegExp(Kt)))throw new Error("Invalid RHS");i.match(RegExp(Er,"g"))?.forEach(n=>{if(n==="...")this.outputDims=this.outputDims.concat(this.ellipsisDims);else{let a=this.symbolToInfo.get(n);if(a===void 0)throw new Error("Invalid RHS symbol");this.outputDims.push(a.dimValue)}}),this.rhs=this.processTerm(i,!1,this.outputDims)}addSymbol(e,t,r){let i=this.symbolToInfo.get(e);if(i!==void 0){if(i.dimValue!==t&&i.count!==1)throw new Error("Dimension mismatch");i.count++,i.inputIndices.push(r)}else i={count:1,dimValue:t,inputIndices:[r]};this.symbolToInfo.set(e,i)}processTerm(e,t,r,i=-1){let n=r.length,a=!1,s=[],u=0;if(!e.match(RegExp(Li))&&!t&&e!=="")throw new Error("Invalid LHS term");let l=e.match(RegExp(Er,"g")),d=new du(i);return l?.forEach((f,c)=>{if(f==="..."){if(a)throw new Error("Only one ellipsis is allowed per input term");a=!0;let h=n-l.length+1;if(h<0)throw new Error("Ellipsis out of bounds");if(s=r.slice(u,u+h),this.hasEllipsis){if(this.ellipsisDims.length!==s.length||this.ellipsisDims.toString()!==s.toString())throw new Error("Ellipsis dimensions mismatch")}else if(t)this.hasEllipsis=!0,this.ellipsisDims=s;else throw new Error("Ellipsis must be specified in the LHS");for(let y=0;y<s.length;y++){let g=String.fromCharCode(48+y);d.addSymbol(g,c+y),this.addSymbol(g,r[u++],i)}}else d.addSymbol(f,c+(this.hasEllipsis?this.ellipsisDims.length-1:0)),this.addSymbol(f,r[u++],i)}),d}},Ui=e=>e+"_max",cu=(e,t,r,i)=>{let n=e.map(d=>d.length).map((d,f)=>M(`input${f}`,t,d)),a=z.size(i),s=j("output",t,i.length),u=[...r.symbolToInfo.keys()].filter(d=>!r.rhs.symbolToIndices.has(d)),l=d=>{let f=[],c="var prod = 1.0;",h="var sum = 0.0;",y="sum += prod;",g=[],w=[],x=[],$=[],_=r.symbolToInfo.size===r.rhs.symbolToIndices.size;r.symbolToInfo.forEach((S,k)=>{if(r.rhs.symbolToIndices.has(k)){let E=r.rhs.symbolToIndices.get(k)?.[0];E!==void 0&&r.lhs.forEach((C,O)=>{if(S.inputIndices.includes(O)){let N=C.symbolToIndices.get(k);if(N===void 0)throw new Error("Invalid symbol error");N.forEach(F=>{f.push(`${n[O].indicesSet(`input${O}Indices`,F,s.indicesGet("outputIndices",E))}`)})}})}else r.lhs.forEach((E,C)=>{if(S.inputIndices.includes(C)){let O=E.symbolToIndices.get(k);if(O===void 0)throw new Error("Invalid symbol error");O.forEach(N=>{g.push(`${n[C].indicesSet(`input${C}Indices`,N,`${k}`)}`)}),$.push(`prod *= ${n[C].getByIndices(`input${C}Indices`)};`)}}),w.push(`for(var ${k}: u32 = 0; ${k} < uniforms.${Ui(k)}; ${k}++) {`),x.push("}")});let T=_?[...f,`let sum = ${n.map((S,k)=>S.getByIndices(`input${k}Indices`)).join(" * ")};`]:[...f,h,...w,...g,c,...$,y,...x];return`
            ${d.registerUniforms(u.map(S=>({name:`${Ui(S)}`,type:"u32"}))).registerUniform("outputSize","u32").declareVariables(...n,s)}

            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
            var outputIndices = ${s.offsetToIndices("global_idx")};
            ${n.map((S,k)=>`var input${k}Indices: ${n[k].type.indices};`).join(`
`)}
            ${T.join(`
`)};
            ${s.setByOffset("global_idx","sum")};
          }`};return{name:"Einsum",shaderCache:{hint:r.equation,inputDependencies:e.map(()=>"rank")},getRunData:()=>{let d=u.filter(c=>r.symbolToInfo.has(c)).map(c=>({type:12,data:r.symbolToInfo.get(c)?.dimValue||0}));d.push({type:12,data:a});let f=e.map((c,h)=>[...K(c)]).reduce((c,h)=>c.concat(h),d);return f.push(...K(i)),{outputs:[{dims:i,dataType:t}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:f}},getShaderSource:l}},mc=(e,t)=>{let r=new pu(e.inputs,t.equation),i=r.outputDims,n=e.inputs.map((a,s)=>a.dims);e.compute(cu(n,e.inputs[0].dataType,r,i))},gc=e=>{let t=e.equation.replace(/\s+/g,"");return pe({equation:t})}}),fu,Wi,hu,mu,yc,ug=P(()=>{"use strict";J(),ie(),ae(),fu=e=>{if(!e||e.length!==2)throw new Error("Expand requires 2 input.");let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=r.length<t.length?0:r.length-t.length,n=t.length<r.length?0:t.length-r.length;for(;i<r.length&&n<t.length;++i,++n)if(r[i]!==t[n]&&r[i]!==1&&t[n]!==1)throw new Error("Expand requires shape to be broadcastable to input")},Wi=(e,t)=>{let r=e.length-t.length,i=[];for(let n=0;n<r;++n)i.push(e[n]);for(let n=0;n<t.length;++n)i.push(t[n]===1?e[n+r]:t[n]);return i},hu=(e,t)=>e.length>t.length?Wi(e,t):Wi(t,e),mu=e=>{let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=hu(t,r),n=e[0].dataType,a=n===9||z.size(t)===1,s=n===9||t.length>0&&t[t.length-1]%4===0?4:1,u=a||i.length>0&&i[i.length-1]%4===0?4:1,l=Math.ceil(z.size(i)/u),d=c=>{let h=M("input",n,t.length,s),y=j("output",n,i.length,u),g;if(n===9){let w=(x,$,_="")=>`
          let outputIndices${$} = ${y.offsetToIndices(`outputOffset + ${$}u`)};
          let offset${$} = ${h.broadcastedIndicesToOffset(`outputIndices${$}`,y)};
          let index${$} = offset${$} / 4u;
          let component${$} = offset${$} % 4u;
          ${x}[${$}] = ${_}(${h.getByOffset(`index${$}`)}[component${$}]);
        `;g=`
        let outputOffset = global_idx * ${u};
        var data = vec4<u32>(0);
        ${w("data",0,"u32")}
        ${w("data",1,"u32")}
        ${w("data",2,"u32")}
        ${w("data",3,"u32")}
        ${y.setByOffset("global_idx","data")}
      }`}else g=`
        let outputIndices = ${y.offsetToIndices(`global_idx * ${u}`)};
        let inputOffset = ${h.broadcastedIndicesToOffset("outputIndices",y)};
        let data = ${y.type.value}(${h.getByOffset(`inputOffset / ${s}`)});
        ${y.setByOffset("global_idx","data")}
      }`;return`
    ${c.registerUniform("vec_size","u32").declareVariables(h,y)}
    ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
    ${g}`},f=[{type:12,data:l},...K(t,i)];return{name:"Expand",shaderCache:{hint:`${i.length};${s}${u}`,inputDependencies:["rank"]},getShaderSource:d,getRunData:()=>({outputs:[{dims:i,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:f})}},yc=e=>{fu(e.inputs),e.compute(mu(e.inputs),{inputs:[0]})}}),gu,_c,lg=P(()=>{"use strict";J(),ie(),ae(),qn(),gu=e=>{let t=e[0].dataType,r=z.size(e[0].dims),i=z.size(e[1].dims),n=i%4===0,a=s=>{let u=M("x",t,[1],4),l=M("bias",t,[1],4),d=j("y",t,[1],4),f=[{name:"output_vec_size",type:"u32"},{name:"bias_size",type:"u32"}],c=y=>`
      let bias${y}_offset: u32 = (global_idx * 4 + ${y}) % uniforms.bias_size;
      let bias${y} = ${l.getByOffset(`bias${y}_offset / 4`)}[bias${y}_offset % 4];`,h=n?`
      let bias = ${l.getByOffset("global_idx % (uniforms.bias_size / 4)")};`:`${c(0)}${c(1)}${c(2)}${c(3)}
      let bias = ${u.type.value}(bias0, bias1, bias2, bias3);`;return`${s.registerUniforms(f).declareVariables(u,l,d)}

    ${yn(ke(t))}

    ${s.mainStart(Nt)}
      ${s.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_vec_size")}

      let x = ${u.getByOffset("global_idx")};
      ${h}
      let x_in = x + bias;
      ${d.setByOffset("global_idx",_n("x_in"))}
    }`};return{name:"FastGeluWithBias",shaderCache:{hint:`${n}`,inputDependencies:["type","type"]},getShaderSource:a,getRunData:s=>({outputs:[{dims:s[0].dims,dataType:s[0].dataType}],programUniforms:[{type:12,data:Math.ceil(r/4)},{type:12,data:i}],dispatchGroup:{x:Math.ceil(r/Nt/4)}})}},_c=e=>{e.inputs.length<2||z.size(e.inputs[1].dims)===0?Pp(e):e.compute(gu(e.inputs))}}),yu,_u,bc,wc,dg=P(()=>{"use strict";J(),ie(),we(),ae(),yu=e=>{if(!e||e.length!==2)throw new Error("Gather requires 2 inputs.")},_u=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r.length,a=z.normalizeAxis(t.axis,n),s=r.slice(0);s.splice(a,1,...i);let u=r[a],l=e[0].dataType===9?4:1,d=Math.ceil(z.size(s)/l),f=[{type:12,data:d},{type:6,data:u},{type:12,data:a},...K(e[0].dims,e[1].dims,s)],c=h=>{let y=M("data",e[0].dataType,e[0].dims.length,l),g=M("inputIndices",e[1].dataType,e[1].dims.length),w=j("output",e[0].dataType,s.length,l),x=_=>{let T=i.length,S=`var indicesIndices${_}  = ${g.type.indices}(0);`;for(let k=0;k<T;k++)S+=`${T>1?`indicesIndices${_}[${k}]`:`indicesIndices${_}`} = ${s.length>1?`outputIndices${_}[uniforms.axis + ${k}]`:`outputIndices${_}`};`;S+=`
          var idx${_} = ${g.getByIndices(`indicesIndices${_}`)};
          if (idx${_} < 0) {
            idx${_} = idx${_} + uniforms.axisDimLimit;
          }
          var dataIndices${_} : ${y.type.indices};
        `;for(let k=0,E=0;k<n;k++)k===a?(S+=`${n>1?`dataIndices${_}[${k}]`:`dataIndices${_}`} = u32(idx${_});`,E+=T):(S+=`${n>1?`dataIndices${_}[${k}]`:`dataIndices${_}`} = ${s.length>1?`outputIndices${_}[${E}]`:`outputIndices${_}`};`,E++);return S},$;if(e[0].dataType===9){let _=(T,S,k="")=>`
          let outputIndices${S} = ${w.offsetToIndices(`outputOffset + ${S}u`)};
          ${x(S)};
          let offset${S} = ${y.indicesToOffset(`dataIndices${S}`)};
          let index${S} = offset${S} / 4u;
          let component${S} = offset${S} % 4u;
          ${T}[${S}] = ${k}(${y.getByOffset(`index${S}`)}[component${S}]);
        `;$=`
        let outputOffset = global_idx * ${l};
        var value = vec4<u32>(0);
        ${_("value",0,"u32")}
        ${_("value",1,"u32")}
        ${_("value",2,"u32")}
        ${_("value",3,"u32")}
        ${w.setByOffset("global_idx","value")}
      `}else $=`
      let outputIndices = ${w.offsetToIndices("global_idx")};
      ${x("")};
      let value = ${y.getByIndices("dataIndices")};
      ${w.setByOffset("global_idx","value")};
      `;return`
      ${h.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(y,g,w)}
      ${h.mainStart()}
        ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        ${$}
      }`};return{name:"Gather",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:s,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:f}),getShaderSource:c}},bc=e=>pe({axis:e.axis}),wc=(e,t)=>{let r=e.inputs;yu(r),e.compute(_u(e.inputs,t))}}),bu,$c,vc,pg=P(()=>{"use strict";J(),ie(),ae(),bu=(e,t,r,i,n,a,s,u,l)=>{let d=[{type:12,data:a},{type:12,data:i},{type:12,data:n},{type:12,data:r},{type:12,data:s},{type:12,data:u},{type:12,data:l}],f=[a];d.push(...K(t.dims,f));let c=h=>{let y=M("indices_data",t.dataType,t.dims.length),g=j("input_slice_offsets_data",12,1,1),w=[y,g],x=[{name:"output_size",type:"u32"},{name:"batch_dims",type:"u32"},{name:"input_dims",type:"u32",length:n.length},{name:"sizes_from_slice_dims_data",type:"u32",length:r.length},{name:"num_slices_per_batch",type:"u32"},{name:"input_batch_stride",type:"u32"},{name:"num_slice_dims",type:"u32"}];return`
  ${h.registerUniforms(x).declareVariables(...w)}
  ${h.mainStart()}
    ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let batch_idx = global_idx / uniforms.num_slices_per_batch;
    let base_offset = batch_idx * uniforms.input_batch_stride;

    let slice_indices_base_offset = global_idx * uniforms.num_slice_dims;
    var relative_slice_offset = 0;
    for (var dim_idx = 0u; dim_idx < uniforms.num_slice_dims; dim_idx ++) {
      var index = i32(indices_data[dim_idx + slice_indices_base_offset].x);
      let input_dim_idx = uniforms.batch_dims + dim_idx;
      if (index < 0) {
        ${n.length===1?"index += i32(uniforms.input_dims);":"index += i32(uniforms.input_dims[input_dim_idx]);"}
      }
      ${r.length===1?"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data);":"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data[dim_idx]);"}
    }

    input_slice_offsets_data[global_idx] =  base_offset + u32(relative_slice_offset);
  }`};return e.compute({name:"computeSliceOffsets",shaderCache:{hint:`${n.length}_${r.length}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:f,dataType:e.inputs[1].dataType}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:d}),getShaderSource:c},{inputs:[t],outputs:[-1]})[0]},$c=(e,t)=>{let r=e.inputs,i=r[0].dims,n=r[0].dataType,a=r[1].dims,s=a[a.length-1],u=z.sizeToDimension(a,a.length-1),l=z.sizeFromDimension(i,t.batchDims+s),d=z.sizeToDimension(i,t.batchDims),f=z.sizeFromDimension(i,t.batchDims),c=u/d,h=new Array(s),y=l;for(let S=0;S<s;++S)h[s-1-S]=y,y*=i[t.batchDims+s-1-S];let g=bu(e,r[1],h,t.batchDims,i,u,c,f,s),w=t.batchDims+s;if(w>i.length)throw new Error("last dimension of indices must not be larger than rank of input tensor");let x=a.slice(0,-1).concat(i.slice(w)),$=z.size(x),_=[{type:12,data:$},{type:12,data:l},...K(r[0].dims,g.dims,x)],T=S=>{let k=M("data",r[0].dataType,r[0].dims.length),E=M("slice_offsets",12,g.dims.length),C=j("output",r[0].dataType,x.length);return`
          ${S.registerUniform("output_size","u32").registerUniform("slice_size","u32").declareVariables(k,E,C)}
            ${S.mainStart()}
            ${S.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let slice_offset = slice_offsets[global_idx / uniforms.slice_size];
          output[global_idx] = data[u32(slice_offset) + global_idx % uniforms.slice_size];
        }`};e.compute({name:"GatherND",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:x,dataType:n}],dispatchGroup:{x:Math.ceil($/64)},programUniforms:_}),getShaderSource:T},{inputs:[r[0],g]})},vc=e=>({batchDims:e.batch_dims,cacheKey:""})}),wu,$u,xc,Tc,cg=P(()=>{"use strict";J(),ie(),we(),ae(),wu=(e,t)=>{if(e.length<3||e.length>4)throw new Error("GatherBlockQuantized requires 3 or 4 inputs.");let r=z.normalizeAxis(t.quantizeAxis,e[0].dims.length),i=t.blockSize,n=e[0],a=e[2],s=e.length===4?e[3]:void 0;if(a.dims.length!==n.dims.length||!n.dims.map((u,l)=>l===r?Math.ceil(u/i)===a.dims[l]:u===a.dims[l]).reduce((u,l)=>u&&l,!0))throw new Error("Scales must have the same rank as the input tensor and the dims should match except on gatherAxis.");if(s){if(s.dataType!==n.dataType)throw new Error("Zero point must have the same data type as the input tensor.");if(s.dims.length!==a.dims.length||!s.dims.map((u,l)=>u===a.dims[l]).reduce((u,l)=>u&&l,!0))throw new Error("Zero point must have the same rank as the input tensor and the dims should match except on quantizeAxis.")}},$u=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r.length,a=z.normalizeAxis(t.gatherAxis,n),s=z.normalizeAxis(t.quantizeAxis,n),u=r.slice(0);u.splice(a,1,...i);let l=z.size(u),d=e[2].dataType,f=e[0].dataType===22,c=[{type:12,data:l},{type:12,data:s},{type:12,data:a},{type:12,data:t.blockSize},...K(...e.map((y,g)=>y.dims),u)],h=y=>{let g=M("data",e[0].dataType,e[0].dims.length),w=M("inputIndices",e[1].dataType,e[1].dims.length),x=M("scales",e[2].dataType,e[2].dims.length),$=e.length>3?M("zeroPoint",e[3].dataType,e[3].dims.length):void 0,_=j("output",d,u.length),T=[g,w,x];$&&T.push($);let S=[{name:"output_size",type:"u32"},{name:"quantize_axis",type:"u32"},{name:"gather_axis",type:"u32"},{name:"block_size",type:"u32"}];return`
        ${y.registerUniforms(S).declareVariables(...T,_)}
        ${y.mainStart()}
        let output_indices = ${_.offsetToIndices("global_idx")};
        var indices_indices = ${w.type.indices}(0);
        ${i.length>1?`
          for (var i: u32 = 0; i < ${i.length}; i++) {
            let index = ${_.indicesGet("output_indices","uniforms.gather_axis + i")};
            ${w.indicesSet("indices_indices","i","index")};
          }`:`indices_indices = ${_.indicesGet("output_indices","uniforms.gather_axis")};`};
        var data_indices = ${g.type.indices}(0);
        for (var i: u32 = 0; i < uniforms.gather_axis; i++) {
          let index = ${_.indicesGet("output_indices","i")};
          ${g.indicesSet("data_indices","i","index")};
        }
        var index_from_indices = ${w.getByIndices("indices_indices")};
        if (index_from_indices < 0) {
          index_from_indices += ${r[a]};
        }
        ${g.indicesSet("data_indices","uniforms.gather_axis","u32(index_from_indices)")};
        for (var i = uniforms.gather_axis + 1; i < ${u.length}; i++) {
          let index = ${_.indicesGet("output_indices",`i + ${i.length} - 1`)};
          ${g.indicesSet("data_indices","i","index")};
        }
        let data_offset = ${g.indicesToOffset("data_indices")};
        let data_index = data_offset % 8;
        // Convert 4-bit packed data to 8-bit packed data.
        let packed_4bit_quantized_data = ${g.getByOffset("data_offset / 8")};
        let packed_8bit_quantized_data = (packed_4bit_quantized_data >> (4 * (data_index % 2))) & 0x0f0f0f0f;
        let quantized_data_vec = ${f?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_quantized_data));
        let quantized_data = quantized_data_vec[data_index / 2];
        var scale_indices = data_indices;
        let quantize_axis_index = ${x.indicesGet("data_indices","uniforms.quantize_axis")} / uniforms.block_size;
        ${x.indicesSet("scale_indices","uniforms.quantize_axis","quantize_axis_index")};
        var scale = ${x.getByIndices("scale_indices")};
        ${$?`
              let zero_point_indices = scale_indices;
              let zero_point_offset = ${$.indicesToOffset("zero_point_indices")};
              let zero_point_index = zero_point_offset % 8;
              let packed_4bit_zero_points = ${$.getByOffset("zero_point_offset / 8")};
              let packed_8bit_zero_points = (packed_4bit_zero_points >> (4 * (zero_point_index % 2))) & 0x0f0f0f0f;
              let zero_point_vec = ${f?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_zero_points));
              let zero_point = zero_point_vec[zero_point_index / 2];`:"var zero_point = 0"};
        let dequantized_data = ${ke(d)}(quantized_data - zero_point) * scale;
        ${_.setByOffset("global_idx","dequantized_data")};
    }`};return{name:"GatherBlockQuantized",shaderCache:{hint:`${t.cacheKey};${e.filter((y,g)=>g!==1).map(y=>y.dims.join("_")).join(";")}`,inputDependencies:Array.from({length:e.length},(y,g)=>"rank")},getRunData:()=>({outputs:[{dims:u,dataType:d}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:c}),getShaderSource:h}},xc=(e,t)=>{let r=e.inputs;wu(r,t),e.compute($u(e.inputs,t))},Tc=e=>pe({blockSize:e.blockSize,gatherAxis:e.gatherAxis,quantizeAxis:e.quantizeAxis})}),vu,xu,Sc,kc,fg=P(()=>{"use strict";J(),ie(),we(),ae(),vu=e=>{if(!e||e.length!==2)throw new Error("GatherElements requires 2 inputs.");if(e[0].dims.length<1)throw new Error("GatherElements requires that the data input be rank >= 1.");if(e[0].dims.length!==e[1].dims.length)throw new Error(`GatherElements requires that the data input and
                     indices input tensors be of same rank.`)},xu=(e,t)=>{let r=e[0].dims,i=e[0].dataType,n=r.length,a=e[1].dims,s=e[1].dataType,u=z.normalizeAxis(t.axis,n),l=r[u],d=a.slice(0),f=z.size(d),c=M("input",i,n),h=M("indicesInput",s,a.length),y=j("output",i,d.length),g=[{type:12,data:f},{type:6,data:l},{type:12,data:u}];return g.push(...K(r,a,d)),{name:"GatherElements",shaderCache:{inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:d,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(f/64)},programUniforms:g}),getShaderSource:w=>`
      ${w.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(c,h,y)}
      ${w.mainStart()}
      ${w.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

      let outputIndices = ${y.offsetToIndices("global_idx")};

      var idx = ${h.getByOffset("global_idx")};
      if (idx < 0) {
        idx = idx + uniforms.axisDimLimit;
      }
      var inputIndices = ${c.type.indices}(outputIndices);
      ${c.indicesSet("inputIndices","uniforms.axis","u32(idx)")};
      let value = ${c.getByIndices("inputIndices")};

      ${y.setByOffset("global_idx","value")};
  }`}},Sc=e=>pe({axis:e.axis}),kc=(e,t)=>{let r=e.inputs;vu(r),e.compute(xu(e.inputs,t))}}),Tu,Su,Ic,Ec,hg=P(()=>{"use strict";J(),ie(),ae(),Tu=e=>{if(!e)throw new Error("Input is missing");if(e.length<2||e.length>3)throw new Error("Invaid input number.");if(e.length===3&&e[2].dims.length>2)throw new Error("Invalid input shape of C");if(e[0].dataType!==e[1].dataType||e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("Input types are mismatched")},Su=(e,t)=>{let r=e[0].dims.slice(),i=e[1].dims.slice(),[n,a,s]=Sd.getShapeOfGemmResult(r,t.transA,i,t.transB,e.length===3?e[2].dims:void 0),u=[n,a];if(!u)throw new Error("Can't use gemm on the given tensors");let l=16,d=Math.ceil(a/l),f=Math.ceil(n/l),c=!0,h=z.size(u),y=[{type:12,data:c?d:h},{type:12,data:n},{type:12,data:a},{type:12,data:s},{type:1,data:t.alpha},{type:1,data:t.beta}],g=["type","type"];e.length===3&&(y.push(...K(e[2].dims)),g.push("rank")),y.push(...K(u));let w=$=>{let _="";t.transA&&t.transB?_="value += a[k * uniforms.M + m] * b[n * uniforms.K + k];":t.transA&&!t.transB?_="value += a[k * uniforms.M + m] * b[k * uniforms.N + n];":!t.transA&&t.transB?_="value += a[m * uniforms.K + k] * b[n * uniforms.K + k];":!t.transA&&!t.transB&&(_="value += a[m * uniforms.K + k] * b[k * uniforms.N + n];");let T=t.alpha===1?"":"value *= uniforms.alpha;",S=M("a",e[0].dataType,e[0].dims),k=M("b",e[1].dataType,e[1].dims),E=S.type.value,C=null,O=[S,k];e.length===3&&(C=M("c",e[2].dataType,e[2].dims.length),O.push(C));let N=j("output",e[0].dataType,u.length);O.push(N);let F=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}];return`
  ${$.registerUniforms(F).declareVariables(...O)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let m = global_idx / uniforms.N;
    let n = global_idx % uniforms.N;

    var value = ${E}(0);
    for (var k: u32 = 0u; k < uniforms.K; k++) {
      ${_}
    }

    ${T}
    ${C!=null?`let cOffset = ${C.broadcastedIndicesToOffset("vec2(m, n)",N)}; value += ${E}(uniforms.beta) * ${C.getByOffset("cOffset")};`:""}
    output[global_idx] = value;
  }`},x=$=>{let _=M("a",e[0].dataType,e[0].dims),T=M("b",e[1].dataType,e[1].dims),S=null,k=[_,T];e.length===3&&(S=M("c",e[2].dataType,e[2].dims.length),k.push(S));let E=j("output",e[0].dataType,u.length);k.push(E);let C=[{name:"num_tile_n",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}],O="",N="";t.transA&&t.transB?(N=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${T.type.value}(0);
      }
      `,O="value += tile_a[k][local_id.y] * tile_b[local_id.x][k];"):t.transA&&!t.transB?(N=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${T.type.value}(0);
      }
      `,O="value += tile_a[k][local_id.y] * tile_b[k][local_id.x];"):!t.transA&&t.transB?(N=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${T.type.value}(0);
      }
      `,O="value += tile_a[local_id.y][k] * tile_b[local_id.x][k];"):!t.transA&&!t.transB&&(N=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${T.type.value}(0);
      }
      `,O="value += tile_a[local_id.y][k] * tile_b[k][local_id.x];");let F=t.alpha===1?"":"value *= uniforms.alpha;";return`
  ${$.registerUniforms(C).declareVariables(...k)}
  var<workgroup> tile_a: array<array<${_.type.storage}, ${l}>, ${l}>;
  var<workgroup> tile_b: array<array<${T.type.storage}, ${l}>, ${l}>;
  ${$.mainStart([l,l,1])}
    let tile_col_start = (workgroup_index % uniforms.num_tile_n) * ${l};
    let tile_row_start = (workgroup_index / uniforms.num_tile_n) * ${l};
    let num_tiles = (uniforms.K - 1) / ${l} + 1;
    var k_start = 0u;
    var value = ${E.type.value}(0);
    for (var t: u32 = 0u; t < num_tiles; t++) {
      ${N}
      k_start = k_start + ${l};
      workgroupBarrier();

      for (var k: u32 = 0u; k < ${l}; k++) {
        ${O}
      }
      workgroupBarrier();
    }

    ${F}
    let m = tile_row_start + local_id.y;
    let n = tile_col_start + local_id.x;
    ${S!=null?`let cOffset = ${S.broadcastedIndicesToOffset("vec2(m, n)",E)}; value += ${E.type.value}(uniforms.beta) * ${S.getByOffset("cOffset")};`:""}
    if (m < uniforms.M && n < uniforms.N) {
      output[m * uniforms.N + n] = value;
    }
  }`};return c?{name:"GemmShared",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:u,dataType:e[0].dataType}],dispatchGroup:{x:d*f},programUniforms:y}),getShaderSource:x}:{name:"Gemm",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:u,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:y}),getShaderSource:w}},Ic=e=>{let t=e.transA,r=e.transB,i=e.alpha,n=e.beta;return{transA:t,transB:r,alpha:i,beta:n,cacheKey:`${e.transA};${e.transB};${e.alpha===1}`}},Ec=(e,t)=>{Tu(e.inputs),e.compute(Su(e.inputs,t))}}),Ze,et,gt,yt,ku,Iu,Eu,Cu,zu,Au,Ou,Ru,Cc,zc,mg=P(()=>{"use strict";J(),ie(),we(),ae(),[Ze,et,gt,yt]=[0,1,2,3],ku=e=>{if(e[0].dims.length!==4)throw new Error("only 4-D tensor is supported.");if(e[0].dims.length!==e[1].dims.length)throw new Error("input dimensions must be equal to grid dimensions");if(e[0].dims.length-2!==e[1].dims[e[1].dims.length-1])throw new Error(`last dimension of grid must be equal to ${e[0].dims.length-2}`);if(e[0].dims[0]!==e[1].dims[0])throw new Error("grid batch size must match input batch size")},Iu=`
  fn gs_get_cubic_coeffs(x: f32) -> vec4<f32> {
    let cubic_alpha = -0.75f;
    let x_abs = abs(x);
    var coeffs: vec4<f32>;
    coeffs[0] = (((cubic_alpha * (x_abs + 1) - 5 * cubic_alpha) * (x_abs + 1) + 8 * cubic_alpha) * (x_abs + 1) - 4 * cubic_alpha);
    coeffs[1] = (((cubic_alpha + 2) * x_abs - (cubic_alpha + 3)) * x_abs * x_abs + 1);
    coeffs[2] = (((cubic_alpha + 2) * (1 - x_abs) - (cubic_alpha + 3)) * (1 - x_abs) * (1 - x_abs) + 1);
    coeffs[3] = (((cubic_alpha * (2 - x_abs) - 5 * cubic_alpha) * (2 - x_abs) + 8 * cubic_alpha) * (2 - x_abs) - 4 * cubic_alpha);
    return coeffs;
  }
`,Eu=e=>`
  fn gs_bicubic_interpolate(p: mat4x4<${e}>, x: f32, y: f32) -> ${e} {
    var v: vec4<f32>;
    var coeffs = gs_get_cubic_coeffs(x);
    for (var i = 0; i < 4; i++) {
      v[i] = coeffs[0] * p[i][0] + coeffs[1] * p[i][1] + coeffs[2] * p[i][2] + coeffs[3] * p[i][3];
    }
    coeffs = gs_get_cubic_coeffs(y);
    let pixel = ${e}(coeffs[0] * v[0] + coeffs[1] * v[1] + coeffs[2] * v[2] + coeffs[3] * v[3]);
    return pixel;
  }
`,Cu=e=>`
  fn gs_denormalize(n: f32, length: i32) -> f32 {
    ${e.alignCorners===0?`
    // alignCorners: false => [-1, 1] to [-0.5, length - 0.5]
    return ((n + 1.0) * f32(length) - 1.0) / 2.0;
    `:`
    // alignCorners: true => [-1, 1] to [0, length - 1]
    return (n + 1.0) / 2.0 * (f32(length - 1));
    `}
  }
`,zu=e=>`
  ${e.paddingMode==="reflection"?`
      fn gs_reflect(x: i32, x_min: f32, x_max: f32) -> u32 {
        var dx = 0.0;
        var fx = f32(x);
        let range = x_max - x_min;
        if (fx < x_min) {
          dx = x_min - fx;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_min + r;
          } else {
            fx = x_max - r;
          }
        } else if (fx > x_max) {
          dx = fx - x_max;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_max - r;
          } else {
            fx = x_min + r;
          }
        }
        return u32(fx);
      }`:""}
`,Au=(e,t,r)=>`
  fn pixel_at_grid(r: i32, c: i32, H: i32, W: i32, batch: u32, channel: u32, border: vec4<f32>) -> ${t} {
     var pixel = ${t}(0);
     var indices = vec4<u32>(0);
     indices[${Ze}] = batch;
     indices[${et}] = channel;`+(()=>{switch(r.paddingMode){case"zeros":return`
          if (r >= 0 && r < H && c >=0 && c < W) {
            indices[${gt}] = u32(r);
            indices[${yt}] = u32(c);
          } else {
            return ${t}(0);
          }
        `;case"border":return`
          indices[${gt}] = u32(clamp(r, 0, H - 1));
          indices[${yt}] = u32(clamp(c, 0, W - 1));
        `;case"reflection":return`
          indices[${gt}] = gs_reflect(r, border[1], border[3]);
          indices[${yt}] = gs_reflect(c, border[0], border[2]);
        `;default:throw new Error(`padding mode ${r.paddingMode} is not supported`)}})()+`
    return ${e.getByIndices("indices")};
  }
`,Ou=(e,t,r)=>(()=>{switch(r.mode){case"nearest":return`
          let result = pixel_at_grid(i32(round(y)), i32(round(x)), H_in, W_in, indices[${Ze}], indices[${et}], border);
        `;case"bilinear":return`
          let x1 = i32(floor(x));
          let y1 = i32(floor(y));
          let x2 = x1 + 1;
          let y2 = y1 + 1;

          let p11 = pixel_at_grid(y1, x1, H_in, W_in, indices[${Ze}], indices[${et}], border);
          let p12 = pixel_at_grid(y1, x2, H_in, W_in, indices[${Ze}], indices[${et}], border);
          let p21 = pixel_at_grid(y2, x1, H_in, W_in, indices[${Ze}], indices[${et}], border);
          let p22 = pixel_at_grid(y2, x2, H_in, W_in, indices[${Ze}], indices[${et}], border);

          let dx2 = ${t}(f32(x2) - x);
          let dx1 = ${t}(x - f32(x1));
          let dy2 = ${t}(f32(y2) - y);
          let dy1 = ${t}(y - f32(y1));
          let result = dy2 * (dx2 * p11 + dx1 * p12) + dy1 * (dx2 * p21 + dx1 * p22);
        `;case"bicubic":return`
          let x0 = i32(floor(x)) - 1;
          let y0 = i32(floor(y)) - 1;
          var p: mat4x4<${t}>;
          for (var h = 0; h < 4; h++) {
            for (var w = 0; w < 4; w++) {
              p[h][w] = pixel_at_grid(h + y0, w + x0, H_in, W_in, indices[${Ze}], indices[${et}], border);
            }
          }

          let dx = x - f32(x0 + 1);
          let dy = y - f32(y0 + 1);
          let result = gs_bicubic_interpolate(p, dx, dy);
        `;default:throw new Error(`mode ${r.mode} is not supported`)}})()+`${e.setByOffset("global_idx","result")}`,Ru=(e,t)=>{let r=M("x",e[0].dataType,e[0].dims.length),i=[e[1].dims[0],e[1].dims[1],e[1].dims[2]],n=M("grid",e[1].dataType,i.length,2),a=[e[0].dims[0],e[0].dims[1],e[1].dims[1],e[1].dims[2]];t.format==="NHWC"&&(a=[e[0].dims[0],e[1].dims[1],e[1].dims[2],e[0].dims[3]],[Ze,et,gt,yt]=[0,3,1,2]);let s=j("output",e[0].dataType,a.length),u=r.type.value,l=z.size(a),d=[{type:12,data:l},...K(e[0].dims,i,a)],f=c=>`
  ${c.registerUniform("output_size","u32").declareVariables(r,n,s)}
  ${Iu}
  ${Eu(u)}
  ${Cu(t)}
  ${zu(t)}
  ${Au(r,u,t)}

  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let H_in = i32(uniforms.x_shape[${gt}]);
      let W_in = i32(uniforms.x_shape[${yt}]);

      ${t.alignCorners===0?`
      let x_min = -0.5;
      let x_max = f32(W_in) - 0.5;
      let y_min = -0.5;
      let y_max = f32(H_in) - 0.5;
      `:`
      let x_min = 0.0;
      let x_max = f32(W_in) - 1.0;
      let y_min = 0.0;
      let y_max = f32(H_in) - 1.0;
      `};
      let border = vec4<f32>(x_min, y_min, x_max, y_max);

      let indices = ${s.offsetToIndices("global_idx")};
      var grid_indices = vec3<u32>(indices[${Ze}], indices[${gt}], indices[${yt}]);
      let nxy = ${n.getByIndices("grid_indices")};
      var x = gs_denormalize(f32(nxy[0]), W_in);
      var y = gs_denormalize(f32(nxy[1]), H_in);

      ${Ou(s,u,t)}
  }`;return{name:"GridSample",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:["type","type"]},getRunData:c=>{let h=z.size(a);return{outputs:[{dims:a,dataType:c[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:d}},getShaderSource:f}},Cc=(e,t)=>{ku(e.inputs),e.compute(Ru(e.inputs,t))},zc=e=>pe({alignCorners:e.align_corners,mode:e.mode,paddingMode:e.padding_mode,format:e.format})}),Ie,Mu,Ac,qi,Bu,rr,Oc,Rc=P(()=>{"use strict";J(),ie(),we(),Pn(),Wn(),ae(),ft(),Ie=(e,t)=>e.length>t&&e[t].dims.length>0?e[t]:void 0,Mu=(e,t)=>{let r=e[0],i=Ie(e,1),n=Ie(e,2),a=Ie(e,3),s=Ie(e,4),u=Ie(e,5),l=Ie(e,6),d=Ie(e,7);if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let f=r.dims[0],c=r.dims[1],h=r.dims.length===3?r.dims[2]:t.numHeads*r.dims[4],y=c,g=0,w=0,x=Math.floor(h/t.numHeads);if(l&&d&&z.size(l.dims)&&z.size(d.dims)){if(l.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(l.dims[0]!==f||l.dims[1]!==t.numHeads||l.dims[3]!==x)throw new Error('Input "past_key" shape (batch_size, num_heads, past_sequence_length, head_size)');if(d.dims[0]!==f||d.dims[1]!==t.numHeads||d.dims[3]!==x)throw new Error('Input "past_value" shape (batch_size, num_heads, past_sequence_length, head_size)');if(l.dims[2]!==d.dims[2])throw new Error('Input "past_key" and "past_value" shall have same dim 2 (past_sequence_length)');if(d.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');g=l.dims[2],w=l.dims[2]}else if(l&&z.size(l.dims)||d&&z.size(d.dims))throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $;if(i&&z.size(i.dims)>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(i.dims[2]!==r.dims[2])throw new Error('Input "query" and "key" shall have same dim 2 (hidden_size)');$=2,y=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==x)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(n)throw new Error('Expect "value" be none when "key" has packed kv format.');$=5,y=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==x)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');$=0,y=i.dims[2]}}else{if(r.dims.length!==5)throw new Error('Input "query" is expected to have 5 dimensions when key is empty');if(r.dims[2]!==t.numHeads||r.dims[3]!==3)throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}if(a&&z.size(a.dims)>0){if(a.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimension');if(i&&i.dims.length===5&&i.dims[3]===2)throw new Error("bias is not allowed for packed kv.")}let _=g+y,T=0;if(s&&z.size(s.dims)>0){T=8;let C=s.dims;throw C.length===1?C[0]===f?T=1:C[0]===3*f+2&&(T=3):C.length===2&&C[0]===f&&C[1]===_&&(T=5),T===8?new Error('Input "key_padding_mask" shape shall be (batch_size) or (batch_size, total_sequence_length)'):new Error("Mask not supported")}let S=!1,k=h;if(n&&z.size(n.dims)>0){if(n.dims.length!==3&&n.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==n.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(n.dims.length===3){if(y!==n.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');k=n.dims[2]}else{if(y!==n.dims[2])throw new Error('Input "key" and "value" shall have the same dim 2 (kv_sequence_length)');k=n.dims[1]*n.dims[3],S=!0}}let E=!1;if(s&&z.size(s.dims)>0)throw new Error("Key padding mask is not supported");if(u&&z.size(u.dims)>0){if(u.dims.length!==4)throw new Error('Input "attention_bias" is expected to have 4 dimensions');if(u.dims[0]!==f||u.dims[1]!==t.numHeads||u.dims[2]!==c||u.dims[3]!==_)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:f,sequenceLength:c,pastSequenceLength:g,kvSequenceLength:y,totalSequenceLength:_,maxSequenceLength:w,inputHiddenSize:0,hiddenSize:h,vHiddenSize:k,headSize:x,vHeadSize:Math.floor(k/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:T,scale:t.scale,broadcastResPosBias:E,passPastInKv:S,qkvFormat:$}},Ac=e=>pe({...e}),qi=pe({perm:[0,2,1,3]}),Bu=(e,t,r,i,n,a,s)=>{let u=[i,n,a],l=z.size(u),d=[{type:12,data:l},{type:12,data:s},{type:12,data:a}],f=c=>{let h=j("qkv_with_bias",t.dataType,u),y=M("qkv",t.dataType,u),g=M("bias",r.dataType,u),w=[{name:"output_size",type:"u32"},{name:"bias_offset",type:"u32"},{name:"hidden_size",type:"u32"}];return`
  ${c.registerUniforms(w).declareVariables(y,g,h)}
  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let bias_offset_idx = (global_idx % uniforms.hidden_size) + uniforms.bias_offset;

    qkv_with_bias[global_idx] = qkv[global_idx] + bias[bias_offset_idx];
  }`};return e.compute({name:"MultiHeadAttentionAddBias",shaderCache:{inputDependencies:["type","type"]},getRunData:()=>({outputs:[{dims:u,dataType:t.dataType,gpuDataType:0}],dispatchGroup:{x:Math.ceil(l/64)},programUniforms:d}),getShaderSource:f},{inputs:[t,r],outputs:[-1]})[0]},rr=(e,t,r,i,n,a,s,u)=>{let l=a;if(s&&z.size(s.dims)>0){if(i===1)throw new Error("AddBiasReshape is not implemented. Please export your model with packed QKV or KV");return l=Bu(e,a,s,t,i,r*n,u),l=l.reshape([t,i,r,n]),r===1||i===1?l:e.compute(Oe(l,qi.perm),{inputs:[l],outputs:[-1]})[0]}else return a.dims.length===3&&(l=a.reshape([t,i,r,n])),r===1||i===1?l:e.compute(Oe(l,qi.perm),{inputs:[l],outputs:[-1]})[0]},Oc=(e,t)=>{let r=Mu(e.inputs,t),i=e.inputs[0],n=Ie(e.inputs,1),a=Ie(e.inputs,2),s=Ie(e.inputs,3),u=Ie(e.inputs,4),l=Ie(e.inputs,5),d=Ie(e.inputs,6),f=Ie(e.inputs,7);if(i.dims.length===5)throw new Error("Packed QKV is not implemented");if(n?.dims.length===5)throw new Error("Packed KV is not implemented");let c=n&&a&&n.dims.length===4&&a.dims.length===4,h=rr(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,i,s,0);if(c)return ar(e,h,n,a,u,void 0,d,f,l,r);if(!n||!a)throw new Error("key and value must be provided");let y=rr(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.headSize,n,s,r.hiddenSize),g=rr(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.vHeadSize,a,s,2*r.hiddenSize);ar(e,h,y,g,u,void 0,d,f,l,r)}}),Nu,Du,Pu,Lu,xn,Mc,Bc,Nc=P(()=>{"use strict";J(),ie(),we(),ae(),Nu=e=>{if(!e||e.length<1)throw new Error("too few inputs")},Du=(e,t)=>{let r=[],i=t.numOutputs;return e[1].dims[0]>0&&(e[1].getBigInt64Array().forEach(n=>r.push(Number(n))),i=r.length),pe({numOutputs:i,axis:t.axis,splitSizes:r})},Pu=e=>`
fn calculateOutputIndex(index: u32) -> u32 {
    for (var i: u32 = 0u; i < ${e}u; i += 1u ) {
    if (index < ${V("uniforms.size_in_split_axis","i",e)}) {
        return i;
    }
    }
    return ${e}u;
}`,Lu=e=>{let t=e.length,r=[];for(let i=0;i<t;++i){let n=e[i].setByIndices("indices","input[global_idx]");t===1?r.push(n):i===0?r.push(`if (output_number == ${i}u) { ${n} }`):i===t-1?r.push(`else { ${n} }`):r.push(`else if (output_number == ${i}) { ${n} }`)}return`
      fn writeBufferData(output_number: u32, indices: ${e[0].type.indices}, global_idx: u32) {
        ${r.join(`
`)}
      }`},xn=(e,t)=>{let r=e[0].dims,i=z.size(r),n=e[0].dataType,a=z.normalizeAxis(t.axis,r.length),s=new Array(t.numOutputs),u=M("input",n,r.length),l=new Array(t.numOutputs),d=[],f=[],c=0,h=[{type:12,data:i}];for(let g=0;g<t.numOutputs;g++){c+=t.splitSizes[g],l[g]=c;let w=r.slice();w[a]=t.splitSizes[g],f.push(w),s[g]=j(`output${g}`,n,w.length),d.push({dims:f[g],dataType:e[0].dataType})}h.push({type:12,data:l},...K(r,...f));let y=g=>`
  ${g.registerUniform("input_size","u32").registerUniform("size_in_split_axis","u32",l.length).declareVariables(u,...s)}
  ${Pu(l.length)}
  ${Lu(s)}

  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.input_size")}

    var indices = ${u.offsetToIndices("global_idx")};
    var index = ${u.indicesGet("indices",a)};
    let output_number = calculateOutputIndex(index);
    if (output_number != 0) {
      index -= ${V("uniforms.size_in_split_axis","output_number - 1u",l.length)};
      ${u.indicesSet("indices",a,"index")};
    }
    writeBufferData(output_number, indices, global_idx);
  }`;return{name:"Split",shaderCache:{hint:t.cacheKey,inputDependencies:["rank"]},getShaderSource:y,getRunData:()=>({outputs:d,dispatchGroup:{x:Math.ceil(i/64)},programUniforms:h})}},Mc=(e,t)=>{Nu(e.inputs);let r=e.inputs.length===1?t:Du(e.inputs,t);e.compute(xn(e.inputs,r),{inputs:[0]})},Bc=e=>{let t=e.axis,r=e.splitSizes,i=e.numOutputs<0?r.length:e.numOutputs;if(i!==r.length)throw new Error("numOutputs and splitSizes lengh must be equal");return pe({axis:t,numOutputs:i,splitSizes:r})}}),Uu,Ur,Dc,Pc=P(()=>{"use strict";J(),ie(),we(),ae(),Uu=(e,t)=>{let[r,i,n,a]=e,{numHeads:s,rotaryEmbeddingDim:u}=t;if(r.dims.length!==3&&r.dims.length!==4)throw new Error(`Input 'x' is expected to have 3 or 4 dimensions, got ${r.dims.length}`);if(!z.areEqual(i.dims,[])&&!z.areEqual(i.dims,[1])&&i.dims.length!==2)throw new Error(`Input 'position_ids' is expected to have 0, 1, or 2 dimensions, got ${i.dims.length}`);if(n.dims.length!==2)throw new Error(`Input 'cos_cache' is expected to have 2 dimensions, got ${n.dims.length}`);if(a.dims.length!==2)throw new Error(`Input 'sin_cache' is expected to have 2 dimensions, got ${a.dims.length}`);if(!z.areEqual(n.dims,a.dims))throw new Error("Inputs 'cos_cache' and 'sin_cache' are expected to have the same shape");if(u>0&&s===0)throw new Error("num_heads must be provided if rotary_embedding_dim is specified");let l=r.dims[0],d=r.dims[r.dims.length-2],f=n.dims[0],c=z.sizeFromDimension(r.dims,1)/d,h=u===0?n.dims[1]*2:c/s;if(u>h)throw new Error("rotary_embedding_dim must be less than or equal to head_size");if(i.dims.length===2){if(l!==i.dims[0])throw new Error(`Input 'position_ids' dimension 0 should be of size batch_size, got ${i.dims[0]}`);if(d!==i.dims[1])throw new Error(`Input 'position_ids' dimension 1 should be of size sequence_length, got ${i.dims[1]}`)}if(h/2!==n.dims[1]&&u/2!==n.dims[1])throw new Error(`Input 'cos_cache' dimension 1 should be same as head_size / 2 or rotary_embedding_dim / 2, got ${n.dims[1]}`);if(d>f)throw new Error("Updating cos_cache and sin_cache in RotaryEmbedding is not currently supported")},Ur=(e,t)=>{let{interleaved:r,numHeads:i,rotaryEmbeddingDim:n,scale:a}=t,s=e[0].dims[0],u=z.sizeFromDimension(e[0].dims,1),l=e[0].dims[e[0].dims.length-2],d=u/l,f=e[2].dims[1],c=n===0?f*2:d/i,h=new Array(s,l,d/c,c-f),y=z.computeStrides(h),g=[{type:1,data:a},{type:12,data:h},{type:12,data:y},...e[0].dims.length===3?new Array({type:12,data:[u,d,c,1]}):[],...e[0].dims.length===4?new Array({type:12,data:[u,c,l*c,1]}):[],...K(e[0].dims,e[1].dims,e[2].dims,e[3].dims,e[0].dims)],w=x=>{let $=M("input",e[0].dataType,e[0].dims.length),_=M("position_ids",e[1].dataType,e[1].dims.length),T=M("cos_cache",e[2].dataType,e[2].dims.length),S=M("sin_cache",e[3].dataType,e[3].dims.length),k=j("output",e[0].dataType,e[0].dims.length);return x.registerUniforms([{name:"scale",type:"f32"},{name:"global_shape",type:"u32",length:h.length},{name:"global_strides",type:"u32",length:y.length},{name:"input_output_strides",type:"u32",length:y.length}]),`
        ${x.declareVariables($,_,T,S,k)}

        ${x.mainStart(Nt)}
          let half_rotary_emb_dim = uniforms.${T.name}_shape[1];
          let bsnh = global_idx / uniforms.global_strides % uniforms.global_shape;
          let size = uniforms.global_shape[0] * uniforms.global_strides[0];
          ${x.guardAgainstOutOfBoundsWorkgroupSizes("size")}

          if (bsnh[3] < half_rotary_emb_dim) {
            let position_ids_idx =
                ${_.broadcastedIndicesToOffset("bsnh.xy",j("",_.type.tensor,2))};
            let position_id =
                u32(${_.getByOffset("position_ids_idx")}) + select(0, bsnh[1], position_ids_idx == 0);
            let i = dot(bsnh, uniforms.input_output_strides) + select(0, bsnh[3], ${r});
            let j = i + select(half_rotary_emb_dim, 1, ${r});
            let re = ${$.getByOffset("i")} * ${T.get("position_id","bsnh[3]")} -
                ${$.getByOffset("j")} * ${S.get("position_id","bsnh[3]")};
            ${k.setByOffset("i","re")}
            let im = ${$.getByOffset("i")} * ${S.get("position_id","bsnh[3]")} +
                ${$.getByOffset("j")} * ${T.get("position_id","bsnh[3]")};
            ${k.setByOffset("j","im")}
          } else {
            let k = dot(bsnh, uniforms.input_output_strides) + half_rotary_emb_dim;
            ${k.setByOffset("k",$.getByOffset("k"))}
          }
        }`};return{name:"RotaryEmbedding",shaderCache:{hint:pe({interleaved:r}).cacheKey,inputDependencies:["rank","rank","rank","rank"]},getShaderSource:w,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(z.size(h)/Nt)},programUniforms:g})}},Dc=(e,t)=>{Uu(e.inputs,t),e.compute(Ur(e.inputs,t))}}),Wu,qu,Fi,Fu,Lc,gg=P(()=>{"use strict";we(),J(),Wn(),Rc(),Nc(),ft(),Pc(),ae(),Wu=(e,t)=>{if(t.doRotary&&e.length<=7)throw new Error("cos_cache and sin_cache inputs are required if do_rotary is specified");let r=e[0],i=e[1],n=e[2],a=e[3],s=e[4];if(t.doRotary!==0&&e.length<=7)throw new Error("cos_cast and sin_cache are expected if do_rotary attribute is non-zero");if(t.localWindowSize!==-1)throw new Error("Local attention is not supported");if(t.softcap!==0)throw new Error("Softcap is not supported");if(t.rotaryInterleaved!==0)throw new Error("Rotary interleaved is not supported");if(t.smoothSoftmax)throw new Error("Smooth softmax is not supported");if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let u=!1,l=r.dims[0],d=r.dims[1],f=r.dims.length===3?u?r.dims[2]/3:r.dims[2]:t.numHeads*r.dims[4],c=d,h=0,y=!i||i.dims.length===0,g=Math.floor(y?f/(t.numHeads+2*t.kvNumHeads):f/t.numHeads);y&&(f=g*t.numHeads);let w=a&&a.dims.length!==0,x=s&&s.dims.length!==0;if(w&&a.dims.length===4&&a.dims[0]===l&&a.dims[1]!==t.kvNumHeads&&a.dims[2]===t.kvNumHeads&&a.dims[3]===g)throw new Error("BSNH pastKey/pastValue is not supported");if(w&&x){if(a.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(s.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');h=a.dims[2]}else if(w||x)throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $=1;if(i&&i.dims.length>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(r.dims[2]%i.dims[2]!==0)throw new Error('Dimension 2 of "query" should be a multiple of "key"');c=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==g)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(n)throw new Error('Expect "value" be none when "key" has packed kv format.');c=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==g)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');c=i.dims[2]}}else{if(r.dims.length!==3&&r.dims.length!==5)throw new Error('Input "query" is expected to have 3 or 5 dimensions when key is empty');if(r.dims.length===5&&(r.dims[2]!==t.numHeads||r.dims[3]!==3))throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}let _=0,T=!1,S=t.kvNumHeads?g*t.kvNumHeads:f;if(n&&n.dims.length>0){if(n.dims.length!==3&&n.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==n.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(n.dims.length===3){if(c!==n.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');S=n.dims[2]}else{if(c!==n.dims[2])throw new Error('Input "past_key" and "past_value" shall have the same dim 2 (kv_sequence_length)');S=n.dims[1]*n.dims[3],T=!0}}let k=e.length>4?e[5]:void 0;if(k&&k.dims.length!==1&&k.dims[0]!==l)throw new Error('Input "seqlens" is expected to have 1 dimension and the same dim 0 as batch_size');return{batchSize:l,sequenceLength:d,pastSequenceLength:h,kvSequenceLength:c,totalSequenceLength:-1,maxSequenceLength:-1,inputHiddenSize:0,hiddenSize:f,vHiddenSize:S,headSize:g,vHeadSize:Math.floor(S/t.kvNumHeads),numHeads:t.numHeads,kvNumHeads:t.kvNumHeads,nReps:t.numHeads/t.kvNumHeads,pastPresentShareBuffer:!1,maskType:_,scale:t.scale,broadcastResPosBias:!1,passPastInKv:T,qkvFormat:$}},qu=pe({perm:[0,2,1,3]}),Fi=(e,t,r)=>{let i=t,n=r.kvNumHeads;return t.dims.length===3&&r.kvSequenceLength!==0&&(i=t.reshape([r.batchSize,r.kvSequenceLength,n,r.headSize]),i=e.compute(Oe(i,qu.perm),{inputs:[i],outputs:[-1]})[0]),i},Fu=(e,t,r,i)=>{let n=7,a=["type","type"],s=[e*t],u=e*t,l=[{type:12,data:u},{type:12,data:t},{type:12,data:e}],d=f=>{let c=M("seq_lens",r.dataType,r.dims),h=M("total_seq_lens",i.dataType,i.dims),y=j("pos_ids",n,s),g=[{name:"output_size",type:"u32"},{name:"sequence_length",type:"u32"},{name:"batch_size",type:"u32"}];return`
  ${f.registerUniforms(g).declareVariables(c,h,y)}
  ${f.mainStart()}
    ${f.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let total_sequence_length = u32(${h.getByOffset("0")});
    let is_subsequent_prompt = uniforms.sequence_length > 1 && uniforms.sequence_length != total_sequence_length;
    let is_first_prompt = !is_subsequent_prompt && uniforms.sequence_length == total_sequence_length;
    let batch_idx = global_idx / uniforms.sequence_length;
    let sequence_idx = i32(global_idx % uniforms.sequence_length);
    var pos_id: i32 = 0;
    let seqlen = ${c.getByOffset("batch_idx")};
    let total_seqlen = seqlen + 1;
    if (is_first_prompt) {
      if (sequence_idx < total_seqlen) {
        pos_id = sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (is_subsequent_prompt) {
      let past_seqlen = total_seqlen - i32(uniforms.sequence_length);
      if (past_seqlen + sequence_idx < total_seqlen) {
        pos_id = past_seqlen + sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (global_idx < uniforms.batch_size) {
      ${y.setByOffset("global_idx","seqlen")}
    };
  }
  `};return{name:"GeneratePositionIds",shaderCache:{hint:`${e};${t}`,inputDependencies:a},getRunData:()=>({outputs:[{dims:s,dataType:n}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:l}),getShaderSource:d}},Lc=(e,t)=>{let r=Wu(e.inputs,t);if(e.inputs[0].dims.length===5)throw new Error("Packed QKV is not implemented");if(e.inputs[1]?.dims.length===5)throw new Error("Packed KV is not implemented");let i=e.inputs[0],n=e.inputs[1]&&e.inputs[1].dims.length>0?e.inputs[1]:void 0,a=e.inputs[2]&&e.inputs[2].dims.length>0?e.inputs[2]:void 0,s=e.inputs[3]&&e.inputs[3].dims.length!==0?e.inputs[3]:void 0,u=e.inputs[4]&&e.inputs[4].dims.length!==0?e.inputs[4]:void 0,l=e.inputs.length>4?e.inputs[5]:void 0,d=e.inputs.length>5?e.inputs[6]:void 0,f=r.kvNumHeads?r.kvNumHeads:r.numHeads,c=pe({axis:2,numOutputs:3,splitSizes:[r.numHeads*r.headSize,f*r.headSize,f*r.headSize]}),[h,y,g]=!n&&!a?e.compute(xn([i],c),{inputs:[i],outputs:[-1,-1,-1]}):[i,n,a],w,x;if(t.doRotary){let S=e.compute(Fu(r.batchSize,r.sequenceLength,l,d),{inputs:[l,d],outputs:[-1]})[0],k=e.inputs[7],E=e.inputs[8],C=pe({interleaved:t.rotaryInterleaved!==0,numHeads:r.numHeads,rotaryEmbeddingDim:0,scale:t.scale}),O=[h,S,k,E],N=[-1];w=e.compute(Ur(O,C),{inputs:O,outputs:N})[0],O.splice(0,1,y);let F=pe({interleaved:t.rotaryInterleaved!==0,numHeads:r.kvNumHeads,rotaryEmbeddingDim:0,scale:t.scale});x=e.compute(Ur(O,F),{inputs:O,outputs:N})[0]}let $=rr(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,t.doRotary?w:h,void 0,0),_=Fi(e,t.doRotary?x:y,r),T=Fi(e,g,r);ar(e,$,_,T,void 0,void 0,s,u,void 0,r,l,d)}}),ji,ju,Vu,Uc,yg=P(()=>{"use strict";J(),ie(),ft(),ae(),ji=(e,t,r,i,n,a,s,u)=>{let l=_e(a),d=l===1?"f32":`vec${l}f`,f=l===1?"vec2f":`mat2x${l}f`,c=n*s,h=64;c===1&&(h=256);let y=[n,s,a/l],g=[n,s,2],w=["rank","type","type"],x=[];x.push(...K(y,g));let $=_=>{let T=M("x",t.dataType,3,l),S=M("scale",r.dataType,r.dims),k=M("bias",i.dataType,i.dims),E=j("output",1,3,2),C=[T,S,k,E];return`
  var<workgroup> workgroup_shared : array<${f}, ${h}>;
  const workgroup_size = ${h}u;
  ${_.declareVariables(...C)}
  ${_.mainStart(h)}
    let batch = workgroup_index / uniforms.x_shape[1];
    let channel = workgroup_index % uniforms.x_shape[1];
    let hight = uniforms.x_shape[2];
    // initialize workgroup memory
    var sum = ${d}(0);
    var squared_sum = ${d}(0);
    for (var h = local_idx; h < hight; h += workgroup_size) {
      let value = ${d}(${T.get("batch","channel","h")});
      sum += value;
      squared_sum += value * value;
    }
    workgroup_shared[local_idx] = ${f}(sum, squared_sum);
    workgroupBarrier();

    for (var currSize = workgroup_size >> 1;  currSize > 0; currSize = currSize >> 1) {
      if (local_idx < currSize) {
        workgroup_shared[local_idx] = workgroup_shared[local_idx] + workgroup_shared[local_idx + currSize];
      }
      workgroupBarrier();
    }
    if (local_idx == 0) {
      let sum_final = ${ct("workgroup_shared[0][0]",l)} / f32(hight * ${l});
      let squared_sum_final = ${ct("workgroup_shared[0][1]",l)} / f32(hight * ${l});

      let inv_std_dev = inverseSqrt(squared_sum_final - sum_final * sum_final + f32(${u}));
      let channel_scale = inv_std_dev * f32(scale[channel]);
      let channel_shift = f32(bias[channel]) - sum_final * channel_scale;
      output[workgroup_index] = vec2f(channel_scale, channel_shift);
    }
  }`};return e.compute({name:"InstanceNormComputeChannelScaleShift",shaderCache:{hint:`${l};${u};${h}`,inputDependencies:w},getRunData:()=>({outputs:[{dims:g,dataType:1}],dispatchGroup:{x:c},programUniforms:x}),getShaderSource:$},{inputs:[t,r,i],outputs:[-1]})[0]},ju=(e,t,r)=>{let i=t[0].dims,n=i,a=2,s=i[0],u=i[1],l=z.sizeFromDimension(i,a),d=_e(l),f=z.size(n)/d,c=ji(e,t[0],t[1],t[2],s,l,u,r.epsilon),h=[s,u,l/d],y=[s,u],g=["type","none"],w=x=>{let $=M("x",t[0].dataType,h.length,d),_=M("scale_shift",1,y.length,2),T=j("output",t[0].dataType,h.length,d),S=[$,_,T];return`
  ${x.registerUniform("output_size","u32").declareVariables(...S)}
  ${x.mainStart()}
  ${x.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let outputIndices = ${T.offsetToIndices("global_idx")};
      let batch = outputIndices[0];
      let channel = outputIndices[1];
      let scale_shift = ${_.getByIndices("vec2<u32>(batch, channel)")};
      let value = ${$.getByOffset("global_idx")} * ${T.type.value}(scale_shift.x) + ${T.type.value}(scale_shift.y);
      ${T.setByOffset("global_idx","value")};
  }`};e.compute({name:"InstanceNormalization",shaderCache:{hint:`${d}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:n,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(f/64)},programUniforms:[{type:12,data:f},...K(h,y,h)]}),getShaderSource:w},{inputs:[t[0],c]})},Vu=(e,t,r)=>{let i=t[0].dims,n=i,a=i[0],s=i[i.length-1],u=z.sizeFromDimension(i,1)/s,l=_e(s),d=z.size(n)/l,f=[{type:12,data:u},{type:12,data:Math.floor(s/l)}],c=["type","type"],h=!1,y=[0,i.length-1];for(let $=0;$<i.length-2;$++)h=h||i[$+1]!==1,y.push($+1);h=h&&i[i.length-1]!==1;let g=h?e.compute(Oe(e.inputs[0],y),{inputs:[e.inputs[0]],outputs:[-1]})[0]:e.inputs[0].reshape(Array.from({length:i.length},($,_)=>i[y[_]])),w=ji(e,g,t[1],t[2],a,u,s,r.epsilon),x=$=>{let _=xe(t[0].dataType),T=l===1?"vec2f":`mat${l}x2f`,S=C=>{let O=C===0?"x":"y",N=l===1?"f32":`vec${l}f`;switch(l){case 1:return`${_}(${N}(scale.${O}))`;case 2:return`vec2<${_}>(${N}(scale[0].${O}, scale[1].${O}))`;case 4:return`vec4<${_}>(${N}(scale[0].${O}, scale[1].${O}, scale[2].${O}, scale[3].${O}))`;default:throw new Error(`Not supported compoents ${l}`)}},k=M("input",t[0].dataType,t[0].dims,l),E=j("output",t[0].dataType,n,l);return`
  @group(0) @binding(0) var<storage, read> input : array<${k.type.storage}>;
  @group(0) @binding(1) var<storage, read> scale_input : array<${T}>;
  @group(0) @binding(2) var<storage, read_write> output : array<${E.type.storage}>;
  struct Uniforms {H: u32, C : u32};
  @group(0) @binding(3) var<uniform> uniforms: Uniforms;

  ${$.mainStart()}
    let current_image_number = global_idx / (uniforms.C * uniforms.H);
    let current_channel_number = global_idx % uniforms.C;

    let scale_offset = current_image_number * uniforms.C + current_channel_number;
    let scale = scale_input[scale_offset];
    output[global_idx] = fma(input[global_idx], ${S(0)}, ${S(1)});
  }`};e.compute({name:"InstanceNormalizationNHWC",shaderCache:{hint:`${l}`,inputDependencies:c},getRunData:()=>({outputs:[{dims:n,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:f}),getShaderSource:x},{inputs:[t[0],w]})},Uc=(e,t)=>{t.format==="NHWC"?Vu(e,e.inputs,t):ju(e,e.inputs,t)}}),Hu,Gu,Wc,_g=P(()=>{"use strict";J(),ie(),ae(),Hu=e=>{if(!e||e.length<2)throw new Error("layerNorm requires at least 2 inputs.")},Gu=(e,t,r)=>{let i=t.simplified,n=e[0].dims,a=e[1],s=!i&&e[2],u=n,l=z.normalizeAxis(t.axis,n.length),d=z.sizeToDimension(n,l),f=z.sizeFromDimension(n,l),c=z.size(a.dims),h=s?z.size(s.dims):0;if(c!==f||s&&h!==f)throw new Error(`Size of X.shape()[axis:] == ${f}.
       Size of scale and bias (if provided) must match this.
       Got scale size of ${c} and bias size of ${h}`);let y=[];for(let k=0;k<n.length;++k)k<l?y.push(n[k]):y.push(1);let g=_e(f),w=["type","type"],x=[{type:12,data:d},{type:1,data:f},{type:12,data:Math.floor(f/g)},{type:1,data:t.epsilon}];s&&w.push("type");let $=r>1,_=r>2,T=k=>{let E=xe(e[0].dataType),C=[M("x",e[0].dataType,e[0].dims,g),M("scale",a.dataType,a.dims,g)];s&&C.push(M("bias",s.dataType,s.dims,g)),C.push(j("output",e[0].dataType,u,g)),$&&C.push(j("mean_data_output",1,y)),_&&C.push(j("inv_std_output",1,y));let O=[{name:"norm_count",type:"u32"},{name:"norm_size",type:"f32"},{name:"norm_size_vectorized",type:"u32"},{name:"epsilon",type:"f32"}];return`
  ${k.registerUniforms(O).declareVariables(...C)}
  ${k.mainStart()}
    ${k.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.norm_count")}
    let offset = global_idx * uniforms.norm_size_vectorized;
    var mean_vector = ${hn("f32",g)};
    var mean_square_vector = ${hn("f32",g)};

    for (var h: u32 = 0u; h < uniforms.norm_size_vectorized; h++) {
      let value = ${Mt(E,g,"x[h + offset]")};
      mean_vector += value;
      mean_square_vector += value * value;
    }
    let mean = ${ct("mean_vector",g)} / uniforms.norm_size;
    let inv_std_dev = inverseSqrt(${ct("mean_square_vector",g)} / uniforms.norm_size ${i?"":"- mean * mean"} + uniforms.epsilon);

    for (var j: u32 = 0; j < uniforms.norm_size_vectorized; j++) {
      let f32input = ${Mt(E,g,"x[j + offset]")};
      let f32scale = ${Mt(E,g,"scale[j]")};
      output[j + offset] = ${C[0].type.value}((f32input ${i?"":"- mean"}) * inv_std_dev * f32scale
        ${s?`+ ${Mt(E,g,"bias[j]")}`:""}
      );
    }

    ${$?"mean_data_output[global_idx] = mean":""};
    ${_?"inv_std_output[global_idx] = inv_std_dev":""};
  }`},S=[{dims:u,dataType:e[0].dataType}];return $&&S.push({dims:y,dataType:1}),_&&S.push({dims:y,dataType:1}),{name:"LayerNormalization",shaderCache:{hint:`${g};${r};${i}`,inputDependencies:w},getRunData:()=>({outputs:S,dispatchGroup:{x:Math.ceil(d/64)},programUniforms:x}),getShaderSource:T}},Wc=(e,t)=>{Hu(e.inputs),e.compute(Gu(e.inputs,t,e.outputCount))}}),Ku,qc,bg=P(()=>{"use strict";ie(),Hn(),Gn(),Ku=e=>{if(!e||e.length!==2)throw new Error("MatMul requires 2 inputs.");if(e[0].dims[e[0].dims.length-1]!==e[1].dims[e[1].dims.length-2])throw new Error("shared dimension does not match.")},qc=e=>{Ku(e.inputs);let t=Bt.calcShape(e.inputs[0].dims,e.inputs[1].dims,!0);if(!t)throw new Error("Can't use matmul on the given tensors");let r=t[t.length-1],i=e.inputs[0].dims[e.inputs[0].dims.length-1];if(r<8&&i<8)e.compute(Vn(e.inputs,{activation:""},t));else{let n=t[t.length-2],a=z.size(e.inputs[0].dims.slice(0,-2)),s=z.size(e.inputs[1].dims.slice(0,-2));if(a!==1&&n===1&&s===1){let u=e.inputs[0].reshape([1,a,i]),l=e.inputs[1].reshape([1,i,r]),d=[1,a,r],f=[u,l];e.compute(Lr(f,{activation:""},t,d),{inputs:f})}else e.compute(Lr(e.inputs,{activation:""},t))}}}),Xu,Zu,Qu,Fc,jc,wg=P(()=>{"use strict";J(),ie(),we(),ae(),Xu=(e,t)=>{if(e.length<3||e.length>4)throw new Error("MatMulNBits requires 3 or 4 inputs");let r=e[0],i=r.dims.length;if(r.dims[i-1]!==t.k)throw new Error("The last dim of input shape does not match the k value");let n=Math.floor((t.k+t.blockSize-1)/t.blockSize),a=t.blockSize/8*t.bits,s=e[1];if(!z.areEqual(s.dims,[t.n,n,a]))throw new Error("The second inputs must be 3D tensor with shape N X nBlocksPerCol X blobSize");let u=e[2].dims;if(z.size(u)!==t.n*n)throw new Error("scales input size error.");if(e.length===4){let l=e[3].dims,d=t.bits>4?t.n*n:t.n*Math.floor((n+1)/2);if(z.size(l)!==d)throw new Error("zeroPoints input size error.")}},Zu=(e,t)=>{let r=e[0].dims,i=r.length,n=r[i-2],a=t.k,s=t.n,u=r.slice(0,i-2),l=z.size(u),d=e[1].dims[2]/4,f=e[0].dataType,c=_e(t.k),h=_e(d),y=_e(s),g=u.concat([n,s]),w=n>1&&s/y%2===0?2:1,x=z.size(g)/y/w,$=64,_=[],T=[l,n,a/c],S=z.convertShape(e[1].dims).slice();S.splice(-1,1,d/h),_.push(...K(T)),_.push(...K(S)),_.push(...K(e[2].dims)),e.length===4&&_.push(...K(z.convertShape(e[3].dims)));let k=[l,n,s/y];_.push(...K(k));let E=C=>{let O=T.length,N=M("a",e[0].dataType,O,c),F=M("b",12,S.length,h),X=M("scales",e[2].dataType,e[2].dims.length),G=[N,F,X],L=e.length===4?M("zero_points",12,e[3].dims.length):void 0;L&&G.push(L);let ee=k.length,oe=j("output",e[0].dataType,ee,y),q=xe(e[0].dataType),Y=(()=>{switch(c){case 1:return`array<${q}, 8>`;case 2:return`mat4x2<${q}>`;case 4:return`mat2x4<${q}>`;default:throw new Error(`${c}-component is not supported.`)}})(),re=()=>{let B=`
          // reuse a data
            var input_offset = ${N.indicesToOffset(`${N.type.indices}(batch, row, word_offset)`)};
            var a_data: ${Y};
            for (var j: u32 = 0; j < ${8/c}; j++) {
              a_data[j] = ${N.getByOffset("input_offset")};
              input_offset++;
            }
          `;for(let W=0;W<y*w;W++)B+=`
            b_value = ${h===1?`b${W}_data`:`b${W}_data[i]`};
            b_value_lower = unpack4xU8(b_value & b_mask);
            b_value_upper = unpack4xU8((b_value >> 4) & b_mask);
            b_quantized_values = ${Y}(${Array.from({length:4},(te,A)=>`${q}(b_value_lower[${A}]), ${q}(b_value_upper[${A}])`).join(", ")});
            b_dequantized_values = ${c===1?`${Y}(${Array.from({length:8},(te,A)=>`(b_quantized_values[${A}] - ${L?`zero_point${W}`:"zero_point"}) * scale${W}`).join(", ")});`:`(b_quantized_values - ${Y}(${Array(8).fill(`${L?`zero_point${W}`:"zero_point"}`).join(",")})) * scale${W};`};
            workgroup_shared[local_id.x * ${w} + ${Math.floor(W/y)}]${y>1?`[${W%y}]`:""} += ${Array.from({length:8/c},(te,A)=>`${c===1?`a_data[${A}] * b_dequantized_values[${A}]`:`dot(a_data[${A}], b_dequantized_values[${A}])`}`).join(" + ")};
          `;return B},Q=()=>{let B=`
            var col_index = col * ${y};
            ${L?`
            let zero_point_bytes_per_col = (nBlocksPerCol + 1) / 2;
            var zero_point_byte_count: u32;
            var zero_point_word_index: u32;
            var zero_point_byte_offset: u32;
            let zero_point_nibble_offset: u32 = block & 0x1u;
            var zero_point_bits_offset: u32;
            var zero_point_word: u32;`:`
            // The default zero point is 8 for unsigned 4-bit quantization.
            let zero_point = ${q}(8);`}
            `;for(let W=0;W<y*w;W++)B+=`
            let scale${W} = ${X.getByOffset("col_index * nBlocksPerCol + block")};
            ${L?`
            zero_point_byte_count = col_index * zero_point_bytes_per_col + (block >> 0x1u);
            zero_point_word_index = zero_point_byte_count >> 0x2u;
            zero_point_byte_offset = zero_point_byte_count & 0x3u;
            zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_nibble_offset << 2);
            zero_point_word = ${L.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point${W} = ${q}((zero_point_word) & 0xFu);`:""}
            col_index += 1;`;return B},fe=()=>{let B=`col_index = col * ${y};`;for(let W=0;W<y*w;W++)B+=`
            let b${W}_data = ${F.getByIndices(`${F.type.indices}(col_index, block, word)`)};
            col_index += 1;`;return B+=`
            var b_value: u32;
            let b_mask: u32 = 0x0F0F0F0Fu;
            var b_value_lower: vec4<u32>;
            var b_value_upper: vec4<u32>;
            var b_quantized_values: ${Y};
            var b_dequantized_values: ${Y};`,B};return`
        var<workgroup> workgroup_shared: array<${oe.type.value}, ${w*$}>;
        ${C.declareVariables(...G,oe)}
        ${C.mainStart([$,1,1])}
          let output_indices = ${oe.offsetToIndices(`(global_idx / ${$}) * ${w}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let nBlocksPerCol = uniforms.b_shape[1];

          for (var block = local_id.x; block < nBlocksPerCol; block += ${$}) {
            //process one block
            var word_offset: u32 = block * ${t.blockSize/c};
            ${Q()}
            for (var word: u32 = 0; word < ${d}; word += ${h}) {
              ${fe()}
              for (var i: u32 = 0; i < ${h}; i++) {
                ${re()}
                word_offset += ${8/c};
              }
            }
          }
          workgroupBarrier();

          if (local_id.x < ${w}) {
            var output_value: ${oe.type.value} = ${oe.type.value}(0);
            var workgroup_shared_offset: u32 = local_id.x;
            for (var b: u32 = 0u; b < ${$}u; b++) {
              output_value += workgroup_shared[workgroup_shared_offset];
              workgroup_shared_offset += ${w};
            }
            ${oe.setByIndices(`${oe.type.indices}(batch, row, col + local_id.x)`,"output_value")};
          }
        }`};return{name:"MatMulNBits",shaderCache:{hint:`${t.blockSize};${t.bits};${c};${h};${y};${w};${$}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:g,dataType:f}],dispatchGroup:{x},programUniforms:_}),getShaderSource:E}},Qu=(e,t)=>{let r=e[0].dims,i=r.length,n=r[i-2],a=t.k,s=t.n,u=r.slice(0,i-2),l=z.size(u),d=e[1].dims[2]/4,f=e[0].dataType,c=_e(t.k),h=_e(d),y=u.concat([n,s]),g=128,w=s%8===0?8:s%4===0?4:1,x=g/w,$=x*h*8,_=$/c,T=$/t.blockSize,S=z.size(y)/w,k=[],E=[l,n,a/c],C=z.convertShape(e[1].dims).slice();C.splice(-1,1,d/h),k.push(...K(E)),k.push(...K(C)),k.push(...K(e[2].dims)),e.length===4&&k.push(...K(z.convertShape(e[3].dims)));let O=[l,n,s];k.push(...K(O));let N=F=>{let X=E.length,G=M("a",e[0].dataType,X,c),L=M("b",12,C.length,h),ee=M("scales",e[2].dataType,e[2].dims.length),oe=[G,L,ee],q=e.length===4?M("zero_points",12,e[3].dims.length):void 0;q&&oe.push(q);let Y=O.length,re=j("output",e[0].dataType,Y),Q=xe(e[0].dataType),fe=()=>{switch(c){case 1:return`
          let a_data0 = vec4<${Q}>(sub_a[word_offset], sub_a[word_offset + 1], sub_a[word_offset + 2], sub_a[word_offset + 3]);
          let a_data1 = vec4<${Q}>(sub_a[word_offset + 4], sub_a[word_offset + 5], sub_a[word_offset + 6], sub_a[word_offset + 7]);`;case 2:return`
          let a_data0 = vec4<${Q}>(sub_a[word_offset], sub_a[word_offset + 1]);
          let a_data1 = vec4<${Q}>(sub_a[word_offset + 2], sub_a[word_offset + 3]);`;case 4:return`
          let a_data0 = sub_a[word_offset];
          let a_data1 = sub_a[word_offset + 1];`;default:throw new Error(`${c}-component is not supported.`)}};return`
        var<workgroup> sub_a: array<${G.type.value}, ${_}>;
        var<workgroup> inter_results: array<array<${re.type.value}, ${x}>, ${w}>;
        ${F.declareVariables(...oe,re)}
        ${F.mainStart([x,w,1])}
          let output_indices = ${re.offsetToIndices(`workgroup_index * ${w}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let n_blocks_per_col = uniforms.b_shape[1];
          let num_tiles =  (n_blocks_per_col - 1) / ${T} + 1;

          // Loop over shared dimension.
          for (var tile: u32 = 0; tile < num_tiles; tile += 1) {
            let a_col_start = tile * ${_};
            // load one tile A data into shared memory.
            for (var a_offset = local_idx; a_offset < ${_}; a_offset += ${g})
            {
              let a_col = a_col_start + a_offset;
              if (a_col < uniforms.a_shape[2])
              {
                sub_a[a_offset] = ${G.getByIndices(`${G.type.indices}(batch, row, a_col)`)};
              } else {
                sub_a[a_offset] = ${G.type.value}(0);
              }
            }
            workgroupBarrier();

            // each thread process one block
            let b_row = col + local_id.y;
            let block = tile * ${T} + local_id.x;
            ${q?`
            let zero_point_bytes_per_col = (n_blocks_per_col + 1) / 2;
            let zero_point_byte_count = b_row * zero_point_bytes_per_col + (block >> 0x1u);
            let zero_point_word_index = zero_point_byte_count >> 0x2u;
            let zero_point_byte_offset = zero_point_byte_count & 0x3u;
            let zero_point_nibble_offset: u32 = block & 0x1u;
            let zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_nibble_offset << 2);
            let zero_point_word = ${q.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point = ${Q}((zero_point_word) & 0xFu);`:`
            // The default zero point is 8 for unsigned 4-bit quantization.
            let zero_point = ${Q}(8);`}
            let scale = ${ee.getByOffset("b_row * n_blocks_per_col + block")};
            let b_data = ${L.getByIndices(`${L.type.indices}(b_row, block, 0)`)};
            var word_offset = local_id.x * ${t.blockSize/c};
            for (var i: u32 = 0; i < ${h}; i++) {
              ${fe()}
              let b_value = ${h===1?"b_data":"b_data[i]"};
              let b_value_lower = unpack4xU8(b_value & 0x0F0F0F0Fu);
              let b_value_upper = unpack4xU8((b_value >> 4) & 0x0F0F0F0Fu);
              let b_quantized_values = mat2x4<${Q}>(${Array.from({length:4},(B,W)=>`${Q}(b_value_lower[${W}]), ${Q}(b_value_upper[${W}])`).join(", ")});
              let b_dequantized_values = (b_quantized_values - mat2x4<${Q}>(${Array(8).fill("zero_point").join(",")})) * scale;
              inter_results[local_id.y][local_id.x] += ${Array.from({length:2},(B,W)=>`${`dot(a_data${W}, b_dequantized_values[${W}])`}`).join(" + ")};
              word_offset += ${8/c};
            }
            workgroupBarrier();
          }

          if (local_idx < ${w}) {
            var output_value: ${re.type.value} = ${re.type.value}(0);
            for (var b = 0u; b < ${x}; b++) {
              output_value += inter_results[local_idx][b];
            }
            if (col + local_idx < uniforms.output_shape[2])
            {
              ${re.setByIndices(`${re.type.indices}(batch, row, col + local_idx)`,"output_value")}
            }
          }
        }`};return{name:"BlockwiseMatMulNBits32",shaderCache:{hint:`${t.blockSize};${c};${h};${x};${w}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:y,dataType:f}],dispatchGroup:{x:S},programUniforms:k}),getShaderSource:N}},Fc=(e,t)=>{Xu(e.inputs,t),t.blockSize===32&&e.adapterInfo.isVendor("intel")&&e.adapterInfo.isArchitecture("gen-12lp")?e.compute(Qu(e.inputs,t)):e.compute(Zu(e.inputs,t))},jc=e=>pe(e)}),Yu,Ju,el,tl,rl,il,nl,al,Vc,$g=P(()=>{"use strict";J(),ie(),ae(),Yu=e=>{if(!e||e.length<1)throw new Error("Too few inputs");if(e[0].dataType!==1&&e[0].dataType!==10)throw new Error("Input type must be float or float16.");if(e.length>=2){let t=e[0].dims.length*2===e[1].dims[0];if(e.length===4&&(t=e[3].dims[0]*2===e[1].dims[0]),!t)throw new Error("The pads should be a 1D tensor of shape [2 * input_rank] or [2 * num_axes].")}},Ju=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
            k = i32(${e.indicesGet("indices",n)}) - ${V("uniforms.pads",n,r)};
            if (k < 0) {
              break;
            }
            if (k >= i32(${V("uniforms.x_shape",n,t)})) {
              break;
            }
            offset += k * i32(${V("uniforms.x_strides",n,t)});
        `;return`
          value = ${e.type.value}(uniforms.constant_value);
          for (var i = 0; i < 1; i++) {
            var offset = 0;
            var k = 0;
            ${i}
            value = x[offset];
          }
      `},el=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${V("uniforms.pads",n,r)};
                if (k < 0) {
                  k = -k;
                }
                {
                  let _2n_1 = 2 * (i32(${V("uniforms.x_shape",n,t)}) - 1);
                  k = k % _2n_1;
                  if(k >= i32(${V("uniforms.x_shape",n,t)})) {
                    k = _2n_1 - k;
                  }
                }
                offset += k * i32(${V("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},tl=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${V("uniforms.pads",n,r)};
                if (k < 0) {
                  k = 0;
                }
                if (k >= i32(${V("uniforms.x_shape",n,t)})) {
                  k = i32(${V("uniforms.x_shape",n,t)}) - 1;
                }
                offset += k * i32(${V("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},rl=(e,t,r)=>{let i="";for(let n=t-1;n>=0;--n)i+=`
                k = i32(${e.indicesGet("indices",n)}) - ${V("uniforms.pads",n,r)};
                if (k < 0)  {
                  k += i32(${V("uniforms.x_shape",n,t)}]);
                }
                if (k >= i32(${V("uniforms.x_shape",n,t)})) {
                  k -= i32(${V("uniforms.x_shape",n,t)});
                }
                offset += k * i32(${V("uniforms.x_strides",n,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},il=(e,t,r)=>{switch(r.mode){case 0:return Ju(e,t,r.pads.length);case 1:return el(e,t,r.pads.length);case 2:return tl(e,t,r.pads.length);case 3:return rl(e,t,r.pads.length);default:throw new Error("Invalid mode")}},nl=(e,t)=>{let r=z.padShape(e[0].dims.slice(),t.pads),i=e[0].dims,n=z.size(r),a=[{type:12,data:n},{type:6,data:t.pads}],s=e.length>=3&&e[2].data;t.mode===0&&a.push({type:s?e[2].dataType:1,data:t.value}),a.push(...K(e[0].dims,r));let u=["rank"],l=d=>{let f=j("output",e[0].dataType,r.length),c=M("x",e[0].dataType,i.length),h=c.type.value,y=il(f,i.length,t),g=[{name:"output_size",type:"u32"},{name:"pads",type:"i32",length:t.pads.length}];return t.mode===0&&g.push({name:"constant_value",type:s?h:"f32"}),`
            ${d.registerUniforms(g).declareVariables(c,f)}
            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

            let indices = ${f.offsetToIndices("global_idx")};

            var value = ${h}(0);
            ${y}
            output[global_idx] = value;
        }`};return{name:"Pad",shaderCache:{hint:`${t.mode}${s}`,inputDependencies:u},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(z.size(r)/64)},programUniforms:a}),getShaderSource:l}},al=(e,t)=>{if(e.length>1){let r=e[1].getBigInt64Array(),i=e.length>=3&&e[2].data?e[2].dataType===10?e[2].getUint16Array()[0]:e[2].getFloat32Array()[0]:0,n=e[0].dims.length,a=new Int32Array(2*n).fill(0);if(e.length>=4){let u=e[3].getBigInt64Array();for(let l=0;l<u.length;l++)a[Number(u[l])]=Number(r[l]),a[Number(u[l])+n]=Number(r[l+u.length])}else r.forEach((u,l)=>a[Number(l)]=Number(u));let s=[];return a.forEach(u=>s.push(u)),{mode:t.mode,value:i,pads:s}}else return t},Vc=(e,t)=>{Yu(e.inputs);let r=al(e.inputs,t);e.compute(nl(e.inputs,r),{inputs:[0]})}}),Xt,Vi,Hi,Gi,Ki,sl,ol,Xi,Zi,Hc,Gc,Qi,Kc,Xc,Yi,Zc,Qc,Yc,Jc,vg=P(()=>{"use strict";Ve(),J(),ie(),ae(),Xt=e=>{if(me.webgpu.validateInputContent&&(!e||e.length!==1))throw new Error("Pool ops requires 1 input.")},Vi=(e,t,r)=>{let i=t.format==="NHWC",n=e.dims.slice();i&&n.splice(1,0,n.pop());let a=Object.hasOwnProperty.call(t,"dilations"),s=t.kernelShape.slice(),u=t.strides.slice(),l=a?t.dilations.slice():[],d=t.pads.slice();Dr.adjustPoolAttributes(r,n,s,u,l,d);let f=Dr.computePoolOutputShape(r,n,u,l,s,d,t.autoPad),c=Object.assign({},t);a?Object.assign(c,{kernelShape:s,strides:u,pads:d,dilations:l,cacheKey:t.cacheKey}):Object.assign(c,{kernelShape:s,strides:u,pads:d,cacheKey:t.cacheKey});let h=f.slice();return h.push(h.splice(1,1)[0]),[c,i?h:f]},Hi=(e,t)=>{let r=t.format==="NHWC",i=z.size(e),n=z.size(t.kernelShape),a=[{type:12,data:i},{type:12,data:n}],s=[{name:"outputSize",type:"u32"},{name:"kernelSize",type:"u32"}];if(t.kernelShape.length<=2){let u=t.kernelShape[t.kernelShape.length-1],l=t.strides[t.strides.length-1],d=t.pads[t.pads.length/2-1],f=t.pads[t.pads.length-1],c=!!(d+f);a.push({type:12,data:u},{type:12,data:l},{type:12,data:d},{type:12,data:f}),s.push({name:"kw",type:"u32"},{name:"sw",type:"u32"},{name:"pwStart",type:"u32"},{name:"pwEnd",type:"u32"});let h=!1;if(t.kernelShape.length===2){let y=t.kernelShape[t.kernelShape.length-2],g=t.strides[t.strides.length-2],w=t.pads[t.pads.length/2-2],x=t.pads[t.pads.length-2];h=!!(w+x),a.push({type:12,data:y},{type:12,data:g},{type:12,data:w},{type:12,data:x}),s.push({name:"kh",type:"u32"},{name:"sh",type:"u32"},{name:"phStart",type:"u32"},{name:"phEnd",type:"u32"})}return[a,s,!0,c,h]}else{if(r)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let u=z.computeStrides(t.kernelShape);a.push({type:12,data:u},{type:12,data:t.pads},{type:12,data:t.strides}),s.push({name:"kernelStrides",type:"u32",length:u.length},{name:"pads",type:"u32",length:t.pads.length},{name:"strides",type:"u32",length:t.strides.length});let l=t.pads.reduce((d,f)=>d+f);return[a,s,!!l,!1,!1]}},Gi=(e,t,r,i,n,a,s,u,l,d,f,c)=>{let h=n.format==="NHWC",y=t.type.value,g=j("output",t.type.tensor,i);if(n.kernelShape.length<=2){let w="",x="",$="",_=r-(h?2:1);if(f?w=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${_}] = indices[${_}] * uniforms.sw - uniforms.pwStart + i;
                  if (xIndices[${_}] < 0 || xIndices[${_}]
                      >= uniforms.x_shape[${_}]) {
                    pad++;
                    continue;
                  }
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${a}
                }`:w=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${_}] = indices[${_}] * uniforms.sw - uniforms.pwStart + i;
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${a}
                }`,n.kernelShape.length===2){let T=r-(h?3:2);c?x=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${T}] = indices[${T}] * uniforms.sh - uniforms.phStart + j;
                  if (xIndices[${T}] < 0 || xIndices[${T}] >= uniforms.x_shape[${T}]) {
                    pad += i32(uniforms.kw);
                    continue;
                  }
              `:x=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${T}] = indices[${T}] * uniforms.sh - uniforms.phStart + j;
                `,$=`
              }
            `}return`
            ${e.registerUniforms(l).declareVariables(t,g)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

              let indices = ${g.offsetToIndices("global_idx")};
              var xIndices = ${g.offsetToIndices("global_idx")};

              var value = ${y}(${u});
              var pad = 0;
              ${x}
              ${w}
              ${$}
              ${s}

              output[global_idx] = value;
            }`}else{if(h)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let w=n.kernelShape.length,x=n.pads.length,$="";return d?$=`
                if (xIndices[j] >= uniforms.x_shape[j]) {
                  pad++;
                  isPad = true;
                  break;
                }
              }
              if (!isPad) {
                let x_val = x[${t.indicesToOffset("xIndices")}];
                ${a}
              }`:$=`
              }
              let x_val = x[${t.indicesToOffset("xIndices")}];
              ${a}
            `,`
            ${e.registerUniforms(l).declareVariables(t,g)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
              let indices = ${g.offsetToIndices("global_idx")};
              var xIndices = ${g.offsetToIndices("global_idx")};

              var offsets: array<u32, ${w}>;

              var value = ${y}(${u});
              var pad = 0;
              var isPad = false;

              for (var i: u32 = 0u; i < uniforms.kernelSize; i++) {
                var offset = i;
                for (var j = 0u; j < ${w-1}u; j++) {
                  offsets[j] = offset / ${V("uniforms.kernelStrides","j",w)};
                  offset -= offsets[j] * ${V("uniforms.kernelStrides","j",w)};
                }
                offsets[${w-1}] = offset;

                isPad = false;
                for (var j = ${r-w}u; j < ${r}u; j++) {
                  xIndices[j] = indices[j] * ${V("uniforms.strides",`j - ${r-w}u`,w)}
                    + offsets[j - ${r-w}u] - ${V("uniforms.pads","j - 2u",x)};
                  ${$}
              }
              ${s}

              output[global_idx] = value;
            }`}},Ki=e=>`${e.format};${e.ceilMode};${e.autoPad};${e.kernelShape.length}`,sl=e=>`${Ki(e)};${e.countIncludePad}`,ol=e=>`${Ki(e)};${e.storageOrder};${e.dilations}`,Xi=e=>({format:e.format,autoPad:["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],ceilMode:e.ceil_mode,kernelShape:e.kernel_shape,strides:e.strides,pads:e.pads}),Zi=(e,t,r,i)=>{let[n,a]=Vi(t,i,r),s=M("x",t.dataType,t.dims.length),u=s.type.value,l="value += x_val;",d="";n.countIncludePad?d+=`value /= ${u}(uniforms.kernelSize);`:d+=`value /= ${u}(i32(uniforms.kernelSize) - pad);`;let[f,c,h,y,g]=Hi(a,n);f.push(...K(t.dims,a));let w=["rank"];return{name:e,shaderCache:{hint:`${i.cacheKey};${h};${y};${g}`,inputDependencies:w},getRunData:()=>({outputs:[{dims:a,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(z.size(a)/64)},programUniforms:f}),getShaderSource:x=>Gi(x,s,t.dims.length,a.length,n,l,d,0,c,h,y,g)}},Hc=e=>{let t=e.count_include_pad!==0,r=Xi(e);if(r.ceilMode!==0)throw new Error("using ceil() in shape computation is not yet supported for AveragePool");let i={countIncludePad:t,...r,cacheKey:""};return{...i,cacheKey:sl(i)}},Gc=(e,t)=>{Xt(e.inputs),e.compute(Zi("AveragePool",e.inputs[0],!1,t))},Qi={autoPad:"",ceilMode:0,countIncludePad:!1,kernelShape:[],strides:[],pads:[],storageOrder:0,dilations:[]},Kc=e=>{let t=e.format;return{format:t,...Qi,cacheKey:t}},Xc=(e,t)=>{Xt(e.inputs),e.compute(Zi("GlobalAveragePool",e.inputs[0],!0,t))},Yi=(e,t,r,i)=>{let[n,a]=Vi(t,i,r),s=`
      value = max(x_val, value);
    `,u="",l=M("x",t.dataType,t.dims.length),d=["rank"],[f,c,h,y,g]=Hi(a,n);return f.push(...K(t.dims,a)),{name:e,shaderCache:{hint:`${i.cacheKey};${h};${y};${g}`,inputDependencies:d},getRunData:()=>({outputs:[{dims:a,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(z.size(a)/64)},programUniforms:f}),getShaderSource:w=>Gi(w,l,t.dims.length,a.length,n,s,u,t.dataType===10?-65504:-1e5,c,h,y,g)}},Zc=(e,t)=>{Xt(e.inputs),e.compute(Yi("MaxPool",e.inputs[0],!1,t))},Qc=e=>{let t=e.storage_order,r=e.dilations,i=Xi(e);if(t!==0)throw new Error("column major storage order is not yet supported for MaxPool");if(i.ceilMode!==0)throw new Error("using ceil() in shape computation is not yet supported for MaxPool");let n={storageOrder:t,dilations:r,...i,cacheKey:""};return{...n,cacheKey:ol(n)}},Yc=e=>{let t=e.format;return{format:t,...Qi,cacheKey:t}},Jc=(e,t)=>{Xt(e.inputs),e.compute(Yi("GlobalMaxPool",e.inputs[0],!0,t))}}),ul,ll,ef,tf,xg=P(()=>{"use strict";J(),ie(),we(),ae(),ul=(e,t)=>{if(e.length<2||e.length>3)throw new Error("DequantizeLinear requires 2 or 3 inputs.");if(e.length===3&&e[1].dims===e[2].dims)throw new Error("x-scale and x-zero-point must have the same shape.");if(e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[0].dataType===6&&e.length>2)throw new Error("In the case of dequantizing int32 there is no zero point.");if(e[1].dims.length!==0&&e[1].dims.length!==1&&e[1].dims.length!==e[0].dims.length)throw new Error("scale input must be a scalar, a 1D tensor, or have the same rank as the input tensor.");if(e.length>2){if(e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[1].dims.length!==e[2].dims.length)throw new Error("scale and zero-point inputs must have the same rank.");if(!e[1].dims.map((r,i)=>r===e[2].dims[i]).reduce((r,i)=>r&&i,!0))throw new Error("scale and zero-point inputs must have the same shape.")}if(t.blockSize>0){if(e[1].dims.length===0||e[1].dims.length===1&&e[1].dims[0]===1)throw new Error("blockSize must be set only for block quantization.");if(!e[1].dims.map((n,a)=>a===t.axis||n===e[0].dims[a]).reduce((n,a)=>n&&a,!0))throw new Error("For block qunatization, scale input shape to match the input shape except for the axis");if(e[1].dims.length!==e[0].dims.length)throw new Error("For block qunatization the scale input rank must be the same as the x rank.");let r=e[0].dims[t.axis],i=e[1].dims[t.axis];if(t.blockSize<Math.ceil(r/i)||t.blockSize>Math.ceil(r/(i-1)-1))throw new Error("blockSize must be with in the range [ceil(dI / Si), ceil(dI / (Si - 1) - 1)].")}},ll=(e,t)=>{let r=z.normalizeAxis(t.axis,e[0].dims.length),i=e[0].dataType,n=i===3,a=e[0].dims,s=e[1].dataType,u=z.size(a),l=i===3||i===2,d=l?[Math.ceil(z.size(e[0].dims)/4)]:e[0].dims,f=e[1].dims,c=e.length>2?e[2]:void 0,h=c?l?[Math.ceil(z.size(c.dims)/4)]:c.dims:void 0,y=f.length===0||f.length===1&&f[0]===1,g=y===!1&&f.length===1,w=_e(u),x=y&&(!l||w===4),$=x?w:1,_=x&&!l?w:1,T=M("input",l?12:i,d.length,_),S=M("scale",s,f.length),k=c?M("zero_point",l?12:i,h.length):void 0,E=j("output",s,a.length,$),C=[T,S];k&&C.push(k);let O=[d,f];c&&O.push(h);let N=[{type:12,data:u/$},{type:12,data:r},{type:12,data:t.blockSize},...K(...O,a)],F=X=>{let G=[{name:"output_size",type:"u32"},{name:"axis",type:"u32"},{name:"block_size",type:"u32"}];return`
      ${X.registerUniforms(G).declareVariables(...C,E)}
      ${X.mainStart()}
          ${X.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let output_indices = ${E.offsetToIndices("global_idx")};

          // Set input x
          ${l?`
            let input = ${T.getByOffset("global_idx / 4")};
            let x_vec = ${n?"unpack4xI8(input)":"unpack4xU8(input)"};
            let x_value = ${$===1?"x_vec[global_idx % 4]":"x_vec"};`:`let x_value = ${T.getByOffset("global_idx")};`};

          // Set scale input
          ${y?`let scale_value= ${S.getByOffset("0")}`:g?`
            let scale_index = ${E.indicesGet("output_indices","uniforms.axis")};
            let scale_value= ${S.getByOffset("scale_index")};`:`
            var scale_indices: ${S.type.indices} = output_indices;
            let index = ${S.indicesGet("scale_indices","uniforms.axis")} / uniforms.block_size;
            ${S.indicesSet("scale_indices","uniforms.axis","index")};
            let scale_value= ${S.getByIndices("scale_indices")};`};

          // Set zero-point input
          ${k?y?l?`
                let zero_point_input = ${k.getByOffset("0")};
                let zero_point_vec =  ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value= zero_point_vec[0]`:`let zero_point_value = ${k.getByOffset("0")}`:g?l?`
                let zero_point_index = ${E.indicesGet("output_indices","uniforms.axis")};
                let zero_point_input = ${k.getByOffset("zero_point_index / 4")};
                let zero_point_vec =  ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_index % 4]`:`
                let zero_point_index = ${E.indicesGet("output_indices","uniforms.axis")};
                let zero_point_value = ${k.getByOffset("zero_point_index")};`:l?`
                let zero_point_offset = ${S.indicesToOffset("scale_indices")};
                let zero_point_input = ${k.getByOffset("zero_point_offset / 4")};
                let zero_point_vec = ${n?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_offset % 4];`:`let zero_point_value = ${k.getByIndices("scale_indices")};`:`let zero_point_value = ${l?n?"i32":"u32":T.type.value}(0);`};
      // Compute and write output
      ${E.setByOffset("global_idx",`${E.type.value}(x_value - zero_point_value) * scale_value`)};
      }`};return{name:"DequantizeLinear",shaderCache:{hint:t.cacheKey,inputDependencies:k?["rank","rank","rank"]:["rank","rank"]},getShaderSource:F,getRunData:()=>({outputs:[{dims:a,dataType:s}],dispatchGroup:{x:Math.ceil(u/$/64),y:1,z:1},programUniforms:N})}},ef=(e,t)=>{ul(e.inputs,t),e.compute(ll(e.inputs,t))},tf=e=>pe({axis:e.axis,blockSize:e.blockSize})}),dl,pl,rf,Tg=P(()=>{"use strict";Ve(),J(),ae(),dl=(e,t,r)=>{let i=e===t,n=e<t&&r<0,a=e>t&&r>0;if(i||n||a)throw new Error("Range these inputs' contents are invalid.")},pl=(e,t,r,i)=>{let n=Math.abs(Math.ceil((t-e)/r)),a=[n],s=n,u=[{type:12,data:s},{type:i,data:e},{type:i,data:r},...K(a)],l=d=>{let f=j("output",i,a.length),c=f.type.value,h=[{name:"outputSize",type:"u32"},{name:"start",type:c},{name:"delta",type:c}];return`
        ${d.registerUniforms(h).declareVariables(f)}
        ${d.mainStart()}
        ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        output[global_idx] = uniforms.start + ${c}(global_idx) * uniforms.delta;
      }`};return{name:"Range",shaderCache:{hint:`${i}`},getShaderSource:l,getRunData:()=>({outputs:[{dims:a,dataType:i}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:u})}},rf=e=>{let t=0,r=0,i=0;e.inputs[0].dataType===6?(t=e.inputs[0].getInt32Array()[0],r=e.inputs[1].getInt32Array()[0],i=e.inputs[2].getInt32Array()[0]):e.inputs[0].dataType===1&&(t=e.inputs[0].getFloat32Array()[0],r=e.inputs[1].getFloat32Array()[0],i=e.inputs[2].getFloat32Array()[0]),me.webgpu.validateInputContent&&dl(t,r,i),e.compute(pl(t,r,i,e.inputs[0].dataType),{inputs:[]})}}),cl,Ji,en,fl,nf,af,Sg=P(()=>{"use strict";J(),ie(),we(),ae(),cl=(e,t,r,i)=>{if(e!=="none"&&i!=="i32"&&i!=="u32"&&i!=="f32")throw new Error(`Input ${i} is not supported with reduction ${e}.`);let n=`{
                var oldValue = 0;
                loop {
                  let newValueF32 =`,a=`;
                  let newValue = bitcast<i32>(newValueF32);
                  let res = atomicCompareExchangeWeak(&${t}, oldValue, newValue);
                  if res.exchanged {
                    break;
                  }
                  oldValue = res.old_value;
                }
              }`;switch(e){case"none":return`${t}=${r};`;case"add":return i==="i32"||i==="u32"?`atomicAdd(&${t}, bitcast<${i}>(${r}));`:`
              ${n}bitcast<${i}>(oldValue) + (${r})${a}`;case"max":return i==="i32"||i==="u32"?`atomicMax(&${t}, bitcast<${i}>(${r}));`:`
                ${n}max(bitcast<f32>(oldValue), (${r}))${a}`;case"min":return i==="i32"||i==="u32"?`atomicMin(&${t}, bitcast<${i}>(${r}));`:`${n}min(bitcast<${i}>(oldValue), (${r}))${a}`;case"mul":return`${n}(bitcast<${i}>(oldValue) * (${r}))${a}`;default:throw new Error(`Reduction ${e} is not supported.`)}},Ji=(e,t)=>`${e===1?`
    let element_count_dim = uniforms.output_strides;
    let dim_value = uniforms.output_shape;`:`
    let element_count_dim = uniforms.output_strides[${t?"i - indices_start":"i"}];
    let dim_value = uniforms.output_shape[${t?"i - indices_start":"i"} + uniforms.last_index_dimension];`}
    
    if (index >= 0) {
      if (index >= i32(dim_value)) {
        index = i32(dim_value - 1);
      }
    } else {
      if (index < -i32(dim_value)) {
        index = 0;
      } else {
        index += i32(dim_value);
      }
    }
    data_offset += u32((u32(index) * element_count_dim));`,en=(e,t,r)=>`for (var i = 0u; i < uniforms.num_updates_elements; i++) {
        let value = updates[uniforms.num_updates_elements * ${r?"global_idx":"idx"} + i];
        ${cl(e.reduction,"output[data_offset + i]","value",t)}
      }`,fl=(e,t)=>{let r=e[0].dims,i=e[1].dims,n=r,a=1,s=Math.ceil(z.size(i)/a),u=i[i.length-1],l=z.sizeFromDimension(r,u),d=z.sizeFromDimension(i,0)/u,f=[{type:12,data:s},{type:12,data:u},{type:12,data:l},...K(e[1].dims,e[2].dims,n)],c=h=>{let y=M("indices",e[1].dataType,e[1].dims.length),g=M("updates",e[2].dataType,e[2].dims.length,a),w=t.reduction!=="none"&&t.reduction!==""?Od("output",e[0].dataType,n.length):j("output",e[0].dataType,n.length,a);return`
      ${h.registerUniform("output_size","u32").registerUniform("last_index_dimension","u32").registerUniform("num_updates_elements","u32").declareVariables(y,g,w)}
      ${h.mainStart()}
        ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
  var hasDuplicates = false;
  if (${t.reduction==="none"}) {
    for (var i = 0; i < ${d}; i = i + 1) {
      for (var j = i + 1; j < ${d}; j = j + 1) {
        var index_i = i32(indices[i].x);
        var index_j = i32(indices[j].x);
        if (index_i == index_j) {
          hasDuplicates = true;
          break;
        }
      }
      if (hasDuplicates) {
        break;
      }
    }
  }

  if (${t.reduction==="none"} && hasDuplicates) {
    if (global_idx != 0u) {
      return;
    }
    // Process each index-update pair individually when duplicates exist
    for (var idx = 0u; idx < ${d}u; idx++) {
      var data_offset = 0u;
      for (var i = 0u; i < uniforms.last_index_dimension; i++) {
        var index = i32(indices[idx * uniforms.last_index_dimension + i].x);
        ${Ji(r.length,!1)}
      }
      ${en(t,w.type.value,!1)}
    }
    return;
  }

  var data_offset = 0u;
  var indices_start = uniforms.last_index_dimension * global_idx;
  var indices_end = indices_start + uniforms.last_index_dimension;
  for (var i = indices_start; i < indices_end; i++) {
    var index = i32(indices[i].x);
    ${Ji(r.length,!0)}
  }
  ${en(t,w.type.value,!0)}
  }`};return{name:"ScatterND",shaderCache:{hint:`${t.cacheKey}_${t.reduction}`,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:n,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:f}),getShaderSource:c}},nf=e=>pe({reduction:e.reduction}),af=(e,t)=>{e.compute(fl(e.inputs,t),{inputs:[e.inputs[1],e.inputs[2]],outputs:[]})}}),hl,ml,gl,tn,yl,_l,bl,wl,$l,vl,xl,Tl,rn,Sl,kl,Il,El,Cl,sf,of,kg=P(()=>{"use strict";J(),ie(),we(),ae(),hl=(e,t)=>{if(e.every(r=>r>0||(()=>{throw new Error("Resize requires scales input values to be positive")})),e.length>0){if(t.mode==="linear"){if(!(e.length===2||e.length===3||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1||e.length===5&&e[0]===1&&e[1]===1))throw new Error(`For linear mode, Resize requires scales to be 2D, 3D, 4D with either two outermost or one innermost and
            one outermost scale values equal to 1, or 5D with two outermost scale values equal to 1`)}else if(t.mode==="cubic"&&!(e.length===2||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1))throw new Error("Resize requires scales input size to be 2 or 4 for cubic mode")}},ml=(e,t,r)=>{t.every(n=>n>=0&&n<r||(()=>{throw new Error("Resize requires axes input values to be positive and less than rank")}));let i=new Array(r).fill(1);return t.forEach((n,a)=>i[n]=e[a]),i},gl=(e,t,r,i,n,a)=>{let[s,u,l]=r>10?[1,2,3]:[-1,e.length>1?1:-1,-1],d=e[0].dims.length;if(s>0&&e.length>s&&e[s].dims.length>0)e[s].getFloat32Array().forEach(f=>a.push(f));else if(t.coordinateTransformMode==="tf_crop_and_resize")throw new Error("Resize requires RoI input to be specified when coordinateTransformMode is tfCropAndResize");if(u>0&&e.length>u&&e[u].dims.length===1&&e[u].dims[0]>0){if(e[u].getFloat32Array().forEach(f=>i.push(f)),i.length!==0&&i.length!==d&&r>=18&&i.length!==t.axes.length)throw new Error("Resize requires scales input size to be same as input rank or axes size for opset 18 and up");hl(i,t),t.axes.length>0&&ml(i,t.axes,d).forEach((f,c)=>i[c]=f)}if(l>0&&e.length>l&&e[l].dims.length===1&&e[l].dims[0]>0&&(e[l].getBigInt64Array().forEach(f=>n.push(Number(f))),n.length!==0&&n.length!==d&&r>=18&&n.length!==t.axes.length))throw new Error("Resize requires sizes input size to be same as input rank or axes size for opset 18 and up");if(t.axes.length>0){if(i.length!==0&&i.length!==t.axes.length)throw new Error('Resize requires "scales" input size to be of axes rank when axes attributes is specified');if(n.length!==0&&n.length!==t.axes.length)throw new Error('Resize requires "sizes" input size to be of rank axes rank when axes attributes is specified')}if(typeof i<"u"&&typeof n<"u"&&i.length>0&&n.length>d)throw new Error("Resize requires only of scales or sizes to be specified")},tn=(e,t,r,i)=>`
  // The whole part and the fractional part are calculated separately due to inaccuracy of floating
  // point division. As an example, f32(21) / f32(7) may evaluate to 2.99... instead of 3, causing an
  // offset-by-one error later in floor().
  let big = (${e}) * (${t});
  let whole = ${i}(big / (${r}));
  let fract = ${i}(big % (${r})) / ${i}(${r});
  return whole + fract;
`,yl=(e,t)=>`fn getOriginalCoordinateFromResizedCoordinate(xResized: u32, xScale: f32, lengthResized: u32,
     lengthOriginal: u32, roiStart: f32, roiEnd: f32) -> ${t} { `+(()=>{switch(e){case"asymmetric":return`
          if (xScale < 1.0 || floor(xScale) != xScale) {
            return ${t}(xResized) / ${t}(xScale);
          } else {
            ${tn("xResized","lengthOriginal","lengthResized",t)}
          }
        `;case"pytorch_half_pixel":return`if (lengthResized > 1) {
                    return (${t}(xResized) + 0.5) / ${t}(xScale) - 0.5;
                  } else {
                    return 0.0;
                  }`;case"tf_half_pixel_for_nn":return`return (${t}(xResized) + 0.5) / ${t}(xScale);`;case"align_corners":return`if (lengthResized == 1) {
                    return 0.0;
                  } else {
                    ${tn("xResized","lengthOriginal - 1","lengthResized - 1",t)}
                  }`;case"tf_crop_and_resize":return`if (lengthResized > 1) {
                    return ${t}(roiStart) * ${t}(lengthOriginal - 1) +
                        (${t}(xResized) * ${t}(roiEnd - roiStart) * ${t}(lengthOriginal - 1)) /
                        ${t}(lengthResized - 1);
                  } else {
                    return 0.5 * ${t}(roiStart + roiEnd) * ${t}(lengthOriginal - 1);
                  }`;case"half_pixel_symmetric":return`const outputWidth = ${t}xScale * ${t}(lengthResized);
                  const adjustment = ${t}(lengthResized) / outputWidth;
                  const center = ${t}(lengthOriginal) / 2;
                  const offset = center * (1 - adjustment);
                  return offset + ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;case"half_pixel":return`return ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;default:throw new Error(`Coordinate transform mode ${e} is not supported`)}})()+"}",_l=(e,t,r)=>`fn getNearestPixelFromOriginal(xOriginal: ${r}, isDownSample: bool) -> ${r} {`+(()=>{switch(e){case"round_prefer_ceil":return"if (fract(xOriginal) == 0.5) {             return ceil(xOriginal);           } else {             return round(xOriginal);           }";case"floor":return"return floor(xOriginal);";case"ceil":return"return ceil(xOriginal);";case"round_prefer_floor":return"if (fract(xOriginal) == 0.5) {                     return floor(xOriginal);                   } else {                     return round(xOriginal);                   }";default:if(t<11)return"if (isDownSample)                     {                       return ceil(xOriginal);                     } else {                       return xOriginal;                     }";throw new Error(`Nearest mode ${e} is not supported`)}})()+"}",bl=(e,t,r)=>{let i=new Array(r).fill(0).concat(new Array(r).fill(1)),n=e.length===0?i:e.slice();return t.length>0?(t.forEach((a,s)=>{i[a]=n[s],i[s+r]=n[t.length+s]}),i):n},wl=(e,t,r,i)=>{let n=[];if(r.length>0)if(i.length>0){if(e.forEach(a=>n.push(a)),Math.max(...i)>e.length)throw new Error("axes is out of bound");i.forEach((a,s)=>n[a]=r[s])}else r.forEach(a=>n.push(a));else{if(t.length===0)throw new Error("Resize requires either scales or sizes.");n=e.map((a,s)=>Math.round(a*t[s]))}return n},$l=(e,t,r)=>{let i=(()=>{switch(r.keepAspectRatioPolicy){case"not_larger":return r.axes.length>0?Math.min(...r.axes.map(a=>t[a]),Number.MAX_VALUE):Math.min(...t,Number.MAX_VALUE);case"not_smaller":return r.axes.length>0?Math.max(...r.axes.map(a=>t[a]),Number.MIN_VALUE):Math.max(...t,Number.MIN_VALUE);default:throw new Error(`Keep aspect ratio policy ${r.keepAspectRatioPolicy} is not supported`)}})();t.fill(1,0,t.length);let n=e.slice();return r.axes.length>0?(r.axes.forEach(a=>t[a]=i),r.axes.forEach(a=>n[a]=Math.round(e[a]*t[a]))):(t.fill(i,0,t.length),n.forEach((a,s)=>n[s]=Math.round(a*t[s]))),n},vl=(e,t,r,i,n)=>`
    fn calculateOriginalIndicesFromOutputIndices(output_indices: ${e.type.indices}) -> array<${e.type.value}, ${r.length}> {
      var original_indices: array<${e.type.value}, ${r.length}>;
      for (var i:u32 = 0; i < ${r.length}; i++) {
        var output_index = ${e.indicesGet("output_indices","i")};
        var scale = ${V("uniforms.scales","i",i)};
        var roi_low = ${V("uniforms.roi","i",n)};
        var roi_hi = ${V("uniforms.roi",`i + ${t.length}`,n)};
        if (scale == 1.0) {
          original_indices[i] = ${e.type.value}(output_index);
        } else {
          var input_shape_i = ${V("uniforms.input_shape","i",t.length)};
          var output_shape_i = ${V("uniforms.output_shape","i",r.length)};
          original_indices[i] = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                           input_shape_i, roi_low, roi_hi);
        }
      }
      return original_indices;
    }`,xl=(e,t,r,i,n,a,s)=>`
    fn calculateInputIndicesFromOutputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
      var input_indices: ${e.type.indices};
      for (var i:u32 = 0; i < ${i.length}; i++) {
        var output_index = ${t.indicesGet("output_indices","i")};
        var input_index: u32;
        var scale = ${V("uniforms.scales","i",n)};
        if (scale == 1.0) {
          input_index = output_index;
        } else {
          var roi_low = ${V("uniforms.roi","i",a)};
          var roi_hi = ${V("uniforms.roi",`i + ${r.length}`,a)};
          var input_shape_i = ${V("uniforms.input_shape","i",r.length)};
          var output_shape_i = ${V("uniforms.output_shape","i",i.length)};
          var original_idx = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                        input_shape_i, roi_low, roi_hi);
          if (!${s} || (original_idx >= 0 && original_idx < ${t.type.value}(input_shape_i))) {
            if (original_idx < 0) {
              input_index = 0;
            } else if (original_idx > ${t.type.value}(input_shape_i - 1)) {
              input_index = input_shape_i - 1;
            } else {
              input_index = u32(getNearestPixelFromOriginal(original_idx, scale < 1));
            }
          } else {
            input_index = u32(original_idx);
          }
        }
        ${e.indicesSet("input_indices","i","input_index")}
      }
      return input_indices;
    }`,Tl=(e,t)=>`
    fn checkInputIndices(input_indices: ${e.type.indices}) -> bool {
      for (var i:u32 = 0; i < ${t.length}; i++) {
        var input_index = ${e.indicesGet("input_indices","i")};
        if (input_index < 0 || input_index >= ${V("uniforms.input_shape","i",t.length)}) {
          return false;
        }
      }
      return true;
    }`,rn=(e,t,r,i)=>e.rank>i?`
    ${e.indicesSet("input_indices",t,"channel")};
    ${e.indicesSet("input_indices",r,"batch")};
`:"",Sl=(e,t,r,i,n)=>{let[a,s,u,l]=r.length===2?[-1,0,1,-1]:[0,2,3,1],d=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, row: u32, col: u32) -> ${d} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",s,`max(0, min(row, ${r[s]} - 1))`)};
      ${e.indicesSet("input_indices",u,`max(0, min(col, ${r[u]} - 1))`)};
      ${rn(e,l,a,2)}
      return ${e.getByIndices("input_indices")};
    }

    fn bilinearInterpolation(output_indices: ${t.type.indices}) -> ${d} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var row:${d} = originalIndices[${s}];
      var col:${d} = originalIndices[${u}];
      ${i?`if (row < 0 || row > (${r[s]} - 1) || col < 0 || col > (${r[u]} - 1)) {
        return ${n};
      }`:""};
      row = max(0, min(row, ${r[s]} - 1));
      col = max(0, min(col, ${r[u]} - 1));
      var row1: u32 = u32(row);
      var col1: u32 = u32(col);
      var row2: u32 = u32(row + 1);
      var col2: u32 = u32(col + 1);
      var channel: u32 = ${r.length>2?`u32(originalIndices[${l}])`:"0"};
      var batch: u32 =  ${r.length>2?`u32(originalIndices[${a}])`:"0"};
      var x11: ${d} = getInputValue(batch, channel, row1, col1);
      var x12: ${d} = getInputValue(batch, channel, row1, col2);
      var x21: ${d} = getInputValue(batch, channel, row2, col1);
      var x22: ${d} = getInputValue(batch, channel, row2, col2);
      var dx1: ${d} = abs(row - ${d}(row1));
      var dx2: ${d} = abs(${d}(row2) - row);
      var dy1: ${d} = abs(col - ${d}(col1));
      var dy2: ${d} = abs(${d}(col2) - col);
      if (row1 == row2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (col1 == col2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      return (x11 * dx2 * dy2 + x12 * dx2 * dy1 + x21 * dx1 * dy2 + x22 * dx1 * dy1);
    }`},kl=(e,t,r,i,n,a,s,u,l,d)=>{let f=r.length===2,c=!0,[h,y]=f?[0,1]:c?[2,3]:[1,2],g=e.type.value,w=x=>{let $=x===h?"row":"col";return`
      fn ${$}CubicInterpolation(input_indices: ${e.type.indices}, output_indices: ${t.type.indices}) -> ${g} {
        var output_index = ${t.indicesGet("output_indices",x)};
        var originalIdx: ${g} = getOriginalCoordinateFromResizedCoordinate(output_index, ${n[x]},
        ${i[x]}, ${r[x]}, ${a[x]}, ${a[x]} + ${r.length});
        var fractOriginalIdx: ${g} = originalIdx - floor(originalIdx);
        var coefs = getCubicInterpolationCoefs(fractOriginalIdx);

        if (${u} && (originalIdx < 0 || originalIdx > (${r[x]} - 1))) {
          return ${l};
        }
        var data: array<${g}, 4> = array<${g}, 4>(0.0, 0.0, 0.0, 0.0);
        for (var i: i32 = -1; i < 3; i++) {
          var ${$}: ${g} = originalIdx + ${g}(i);
          if (${$} < 0 || ${$} >= ${r[x]}) {
            ${d?`coefs[i + 1] = 0.0;
                        continue;`:u?`return ${l};`:`${$} = max(0, min(${$}, ${r[x]} - 1));`};
          }
        var input_indices_copy: ${e.type.indices} = input_indices;
          ${e.indicesSet("input_indices_copy",x,`u32(${$})`)};
          data[i + 1] = ${x===h?e.getByIndices("input_indices_copy"):"rowCubicInterpolation(input_indices_copy, output_indices)"};
        }
        return cubicInterpolation1D(data, coefs);
      }`};return`
    ${w(h)};
    ${w(y)};
  fn getCubicInterpolationCoefs(s: ${g}) -> array<${g}, 4> {
    var absS = abs(s);
    var coeffs: array<${g}, 4> = array<${g}, 4>(0.0, 0.0, 0.0, 0.0);
    var oneMinusAbsS: ${g} = 1.0 - absS;
    var twoMinusAbsS: ${g} = 2.0 - absS;
    var onePlusAbsS: ${g} = 1.0 + absS;
    coeffs[0] = ((${s} * onePlusAbsS - 5 * ${s}) * onePlusAbsS + 8 * ${s}) * onePlusAbsS - 4 * ${s};
    coeffs[1] = ((${s} + 2) * absS - (${s} + 3)) * absS * absS + 1;
    coeffs[2] = ((${s} + 2) * oneMinusAbsS - (${s} + 3)) * oneMinusAbsS * oneMinusAbsS + 1;
    coeffs[3] = ((${s} * twoMinusAbsS - 5 * ${s}) * twoMinusAbsS + 8 * ${s}) * twoMinusAbsS - 4 * ${s};
    return coeffs;
  }

  fn cubicInterpolation1D(x: array<${g}, 4>, coefs: array<${g}, 4>) -> ${g} {
    var coefsSum: ${g} = coefs[0] + coefs[1] + coefs[2] + coefs[3];
    return (x[0] * coefs[0] + x[1] * coefs[1]+ x[2] * coefs[2]+ x[3] * coefs[3]) / coefsSum;
  }

  fn bicubicInterpolation(output_indices: ${t.type.indices}) -> ${g} {
    var input_indices: ${e.type.indices} = output_indices;
    return colCubicInterpolation(input_indices, output_indices);
  }
    `},Il=(e,t,r,i,n)=>{let[a,s,u,l,d]=r.length===3?[-1,0,1,2,-1]:[0,2,3,4,1],f=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, depth:u32, height: u32, width: u32) -> ${f} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",s,`max(0, min(depth, ${r[s]} - 1))`)};
      ${e.indicesSet("input_indices",u,`max(0, min(height, ${r[u]} - 1))`)};
      ${e.indicesSet("input_indices",l,`max(0, min(width, ${r[l]} - 1))`)};
      ${rn(e,d,a,3)}
      return ${e.getByIndices("input_indices")};
    }

    fn trilinearInterpolation(output_indices: ${t.type.indices}) -> ${f} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var depth:${f} = originalIndices[${s}];
      var height:${f} = originalIndices[${u}];
      var width:${f} = originalIndices[${l}];
      ${i?`if (depth < 0 || depth > (${r[s]} - 1) || height < 0 || height > (${r[u]} - 1) || width < 0 || (width > ${r[l]} - 1)) {
      return ${n};
        }`:""};

    depth = max(0, min(depth, ${r[s]} - 1));
      height = max(0, min(height, ${r[u]} - 1));
      width = max(0, min(width, ${r[l]} - 1));
      var depth1: u32 = u32(depth);
      var height1: u32 = u32(height);
      var width1: u32 = u32(width);
      var depth2: u32 = u32(depth + 1);
      var height2: u32 = u32(height + 1);
      var width2: u32 = u32(width + 1);
      var channel: u32 = ${r.length>3?`u32(originalIndices[${d}])`:"0"};
      var batch: u32 =  ${r.length>3?`u32(originalIndices[${a}])`:"0"};

      var x111: ${f} = getInputValue(batch, channel, depth1, height1, width1);
      var x112: ${f} = getInputValue(batch, channel, depth1, height1, width2);
      var x121: ${f} = getInputValue(batch, channel, depth1, height2, width1);
      var x122: ${f} = getInputValue(batch, channel, depth1, height2, width2);
      var x211: ${f} = getInputValue(batch, channel, depth2, height1, width1);
      var x212: ${f} = getInputValue(batch, channel, depth2, height1, width2);
      var x221: ${f} = getInputValue(batch, channel, depth2, height2, width1);
      var x222: ${f} = getInputValue(batch, channel, depth2, height2, width2);
      var dx1: ${f} = abs(depth - ${f}(depth1));
      var dx2: ${f} = abs(${f}(depth2) - depth);
      var dy1: ${f} = abs(height - ${f}(height1));
      var dy2: ${f} = abs(${f}(height2) - height);
      var dz1: ${f} = abs(width - ${f}(width1));
      var dz2: ${f} = abs(${f}(width2) - width);
      if (depth1 == depth2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (height1 == height2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      if (width1 == width2) {
        dz1 = 0.5;
        dz2 = 0.5;
      }
      return (x111 * dx2 * dy2 * dz2 + x112 * dx2 * dy2 * dz1 + x121 * dx2 * dy1 *dz2 + x122 * dx2 * dy1 * dz1 +
              x211 * dx1 * dy2 * dz2 + x212 * dx1 * dy2 * dz1 + x221 * dx1 * dy1 *dz2 + x222 * dx1 * dy1 * dz1);
    }`},El=(e,t,r,i,n,a)=>{let s=e.dims,u=bl(a,t.axes,s.length),l=wl(s,i,n,t.axes),d=i.slice();i.length===0&&(d=s.map((_,T)=>_===0?1:l[T]/_),t.keepAspectRatioPolicy!=="stretch"&&(l=$l(s,d,t)));let f=j("output",e.dataType,l.length),c=M("input",e.dataType,s.length),h=z.size(l),y=s.length===l.length&&s.every((_,T)=>_===l[T]),g=t.coordinateTransformMode==="tf_crop_and_resize",w=t.extrapolationValue,x=c.type.value,$=_=>`
      ${y?"":`
      ${yl(t.coordinateTransformMode,x)};
      ${(()=>{switch(t.mode){case"nearest":return`
              ${Tl(c,s)};
              ${_l(t.nearestMode,r,x)};
              ${xl(c,f,s,l,d.length,u.length,g)};
              `;case"linear":return`
              ${vl(f,s,l,d.length,u.length)};
              ${(()=>{if(s.length===2||s.length===4)return`${Sl(c,f,s,g,w)}`;if(s.length===3||s.length===5)return`${Il(c,f,s,g,w)}`;throw Error("Linear mode only supports input dims 2, 3, 4 and 5 are supported in linear mode.")})()};
            `;case"cubic":return`
            ${(()=>{if(s.length===2||s.length===4)return`${kl(c,f,s,l,d,u,t.cubicCoeffA,g,t.extrapolationValue,t.excludeOutside)}`;throw Error("Cubic mode only supports input dims 2 and 4 are supported in linear mode.")})()};
            `;default:throw Error("Invalid resize mode")}})()};
      `}
      ${_.registerUniform("output_size","u32").registerUniform("scales","f32",d.length).registerUniform("roi","f32",u.length).declareVariables(c,f)}
      ${_.mainStart()}
        ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
        ${y?"output[global_idx] = input[global_idx];":`
        let output_indices = ${f.offsetToIndices("global_idx")};
        var input_indices: ${c.type.indices};
        ${(()=>{switch(t.mode){case"nearest":return`input_indices = calculateInputIndicesFromOutputIndices(output_indices);
                if (checkInputIndices(input_indices)) {
                  output[global_idx] = ${c.getByIndices("input_indices")};
                } else {
                  output[global_idx] = ${t.extrapolationValue};
                }`;case"linear":return`output[global_idx] = ${s.length===2||s.length===4?"bilinearInterpolation":"trilinearInterpolation"}(output_indices);`;case"cubic":return"output[global_idx] = bicubicInterpolation(output_indices);";default:throw Error(`Unsupported resize mode: ${t.mode}`)}})()};
`}
      }`;return{name:"Resize",shaderCache:{hint:`${t.cacheKey}|${r}|${d.length>0?t.mode==="cubic"?d:d.length:""}|${n.length>0?n:""}|${u.length>0?u:""}|${y}|${t.mode==="nearest"?s.length:s}`,inputDependencies:["rank"]},getShaderSource:$,getRunData:()=>({outputs:[{dims:l,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:[{type:12,data:h},{type:1,data:d},{type:1,data:u},...K(s,l)]})}},Cl=e=>{let t=e.customDataBuffer;return new Uint32Array(t,t.byteOffset,1)[0]},sf=(e,t)=>{let r=[],i=[],n=[],a=Cl(e);if(t.antialias!==0)throw Error("Only default value (0) for Antialias attribute is supported");gl(e.inputs,t,a,r,i,n),e.compute(El(e.inputs[0],t,a,r,i,n),{inputs:[0]})},of=e=>{let t=e.antialias,r=e.axes,i=e.coordinateTransformMode,n=e.cubicCoeffA,a=e.excludeOutside!==0,s=e.extrapolationValue,u=e.keepAspectRatioPolicy,l=e.mode,d=e.nearestMode===""?"simple":e.nearestMode;return pe({antialias:t,axes:r,coordinateTransformMode:i,cubicCoeffA:n,excludeOutside:a,extrapolationValue:s,keepAspectRatioPolicy:u,mode:l,nearestMode:d})}}),zl,Al,uf,Ig=P(()=>{"use strict";J(),ie(),ae(),zl=e=>{if(!e||e.length<3)throw new Error("layerNorm requires at least 3 inputs.");let t=e[0],r=e[1],i=e[2];if(t.dataType!==r.dataType||t.dataType!==i.dataType)throw new Error("All inputs must have the same data type");if(t.dims.length!==3&&t.dims.length!==2)throw new Error("Input must be 2D or 3D");if(r.dims.length!==3&&r.dims.length!==2)throw new Error("Skip must be 2D or 3D");let n=t.dims[t.dims.length-1],a=t.dims[t.dims.length-2];if(r.dims[r.dims.length-1]!==n)throw new Error("Skip must have the same hidden size as input");if(r.dims[r.dims.length-2]!==a)throw new Error("Skip must have the same sequence length as input");if(i.dims.length!==1)throw new Error("Gamma must be 1D");if(i.dims[i.dims.length-1]!==n)throw new Error("Gamma must have the same hidden size as input");if(e.length>3){let s=e[3];if(s.dims.length!==1)throw new Error("Beta must be 1D");if(s.dims[s.dims.length-1]!==n)throw new Error("Beta must have the same hidden size as input")}if(e.length>4){let s=e[4];if(s.dims.length!==1)throw new Error("Bias must be 1D");if(s.dims[s.dims.length-1]!==n)throw new Error("Bias must have the same hidden size as input")}},Al=(e,t,r,i)=>{let n=t.simplified,a=e[0].dims,s=z.size(a),u=a,l=s,d=a.slice(-1)[0],f=i?a.slice(0,-1).concat(1):[],c=!n&&e.length>3,h=e.length>4,y=i&&r>1,g=i&&r>2,w=r>3,x=64,$=_e(d),_=[{type:12,data:l},{type:12,data:$},{type:12,data:d},{type:1,data:t.epsilon}],T=k=>{let E=[{name:"output_size",type:"u32"},{name:"components",type:"u32"},{name:"hidden_size",type:"u32"},{name:"epsilon",type:"f32"}],C=[M("x",e[0].dataType,e[0].dims,$),M("skip",e[1].dataType,e[1].dims,$),M("gamma",e[2].dataType,e[2].dims,$)];c&&C.push(M("beta",e[3].dataType,e[3].dims,$)),h&&C.push(M("bias",e[4].dataType,e[4].dims,$)),C.push(j("output",e[0].dataType,u,$)),y&&C.push(j("mean_output",1,f)),g&&C.push(j("inv_std_output",1,f)),w&&C.push(j("input_skip_bias_sum",e[0].dataType,u,$));let O=xe(e[0].dataType),N=xe(1,$);return`

      ${k.registerUniforms(E).declareVariables(...C)}
      var<workgroup> sum_shared : array<${N}, ${x}>;
      var<workgroup> sum_squared_shared : array<${N}, ${x}>;

      ${k.mainStart([x,1,1])}
        let ix = local_id.x;
        let iy = global_id.x / ${x};

        let hidden_size_vectorized: u32 = uniforms.hidden_size / uniforms.components;
        var stride = hidden_size_vectorized / ${x};
        let offset = ix * stride + iy * hidden_size_vectorized;
        let offset1d = stride * ix;
        if (ix == ${x-1}) {
          stride = hidden_size_vectorized - stride * ix;
        }
        for (var i: u32 = 0; i < stride; i++) {
          let skip_value = skip[offset + i];
          let bias_value = ${h?"bias[offset1d + i]":O+"(0.0)"};
          let input_value = x[offset + i];
          let value = input_value + skip_value + bias_value;
          ${w?"input_skip_bias_sum[offset + i] = value;":""}
          output[offset + i] = value;
          let f32_value = ${Mt(O,$,"value")};
          sum_shared[ix] += f32_value;
          sum_squared_shared[ix] += f32_value * f32_value;
        }
        workgroupBarrier();

        var reduce_size : u32 = ${x};
        for (var curr_size = reduce_size >> 1;  curr_size > 0; curr_size = reduce_size >> 1) {
          reduce_size = curr_size + (reduce_size & 1);
          if (ix < curr_size) {
            sum_shared[ix] += sum_shared[ix + reduce_size];
            sum_squared_shared[ix] += sum_squared_shared[ix + reduce_size];
          }
          workgroupBarrier();
        }

        let sum = sum_shared[0];
        let square_sum = sum_squared_shared[0];
        let mean = ${ct("sum",$)} / f32(uniforms.hidden_size);
        let inv_std_dev = inverseSqrt(${ct("square_sum",$)} / f32(uniforms.hidden_size) ${n?"":"- mean * mean"} + uniforms.epsilon);
        ${y?"mean_output[global_idx] = mean;":""}
        ${g?"inv_std_output[global_idx] = inv_std_dev;":""}

        for (var i: u32 = 0; i < stride; i++) {
          output[offset + i] = (output[offset + i] ${n?"":`- ${O}(mean)`}) *
            ${O}(inv_std_dev) * gamma[offset1d + i]
            ${c?"+ beta[offset1d + i]":""};
        }
      }`},S=[{dims:u,dataType:e[0].dataType}];return r>1&&S.push({dims:f,dataType:1}),r>2&&S.push({dims:f,dataType:1}),r>3&&S.push({dims:a,dataType:e[0].dataType}),{name:"SkipLayerNormalization",shaderCache:{hint:`${$};${y};${g};${w}`,inputDependencies:e.map((k,E)=>"type")},getShaderSource:T,getRunData:()=>({outputs:S,dispatchGroup:{x:Math.ceil(l/d)},programUniforms:_})}},uf=(e,t)=>{zl(e.inputs);let r=[0];e.outputCount>1&&r.push(-3),e.outputCount>2&&r.push(-3),e.outputCount>3&&r.push(3),e.compute(Al(e.inputs,t,e.outputCount,!1),{outputs:r})}}),Ol,Zt,Rl,nn,Ml,Bl,lf,df,Eg=P(()=>{"use strict";J(),ie(),we(),ae(),Ol=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");if(t.axes.length!==0){if(t.axes.length!==t.starts.length||t.axes.length!==t.ends.length)throw new Error("axes, starts and ends must have the same length")}else if(t.starts.length!==t.ends.length)throw new Error("starts and ends must have the same length");e.slice(1).forEach((r,i)=>{if(e[i+1].dataType!==6&&e[i+1].dataType!==7)throw new Error(`Input ${i} must be an array of int32 or int64`)})},Zt=(e,t)=>{let r=[];if(e.length>t)if(e[t].dataType===7)e[t].getBigInt64Array().forEach(i=>r.push(Number(i)));else if(e[t].dataType===6)e[t].getInt32Array().forEach(i=>r.push(Number(i)));else throw new Error(`Input ${t} must be an array of int32 or int64`);return r},Rl=(e,t)=>{if(e.length>1){let r=Zt(e,1),i=Zt(e,2),n=Zt(e,3);return n.length===0&&(n=[...Array(e[0].dims.length).keys()]),pe({starts:r,ends:i,axes:n})}else return t},nn=(e,t,r,i,n)=>{let a=e;return e<0&&(a+=r[i[t]]),n[t]<0?Math.max(0,Math.min(a,r[i[t]]-1)):Math.max(0,Math.min(a,r[i[t]]))},Ml=(e,t,r)=>`fn calculateInputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
          var input_indices: ${e.type.indices};
          var carry = 0u;
          for (var i = ${r.length}; i >= 0; i--) {
            let input_shape_i = ${V("uniforms.input_shape","i",r.length)};
            let steps_i = ${V("uniforms.steps","i",r.length)};
            let signs_i = ${V("uniforms.signs","i",r.length)};
            let starts_i = ${V("uniforms.starts","i",r.length)};
            var output_index = ${t.indicesGet("output_indices","i")};
            var input_index = output_index * steps_i + starts_i + carry;
            carry = input_index / input_shape_i;
            input_index = input_index % input_shape_i;
            if (signs_i < 0) {
              input_index = input_shape_i - input_index - 1u + starts_i;
            }
            ${e.indicesSet("input_indices","i","input_index")};
          }
          return input_indices;
      }`,Bl=(e,t)=>{let r=e[0].dims,i=z.size(r),n=t.axes.length>0?z.normalizeAxes(t.axes,r.length):[...Array(r.length).keys()],a=Zt(e,4);a.forEach($=>$!==0||(()=>{throw new Error("step cannot be 0")})),a.length===0&&(a=Array(n.length).fill(1));let s=t.starts.map(($,_)=>nn($,_,r,n,a)),u=t.ends.map(($,_)=>nn($,_,r,n,a));if(n.length!==s.length||n.length!==u.length)throw new Error("start, ends and axes should have the same number of elements");if(n.length!==r.length)for(let $=0;$<r.length;++$)n.includes($)||(s.splice($,0,0),u.splice($,0,r[$]),a.splice($,0,1));let l=a.map($=>Math.sign($));a.forEach(($,_,T)=>{if($<0){let S=(u[_]-s[_])/$,k=s[_],E=k+S*a[_];s[_]=E,u[_]=k,T[_]=-$}});let d=r.slice(0);n.forEach(($,_)=>{d[$]=Math.ceil((u[$]-s[$])/a[$])});let f={dims:d,dataType:e[0].dataType},c=j("output",e[0].dataType,d.length),h=M("input",e[0].dataType,e[0].dims.length),y=z.size(d),g=[{name:"outputSize",type:"u32"},{name:"starts",type:"u32",length:s.length},{name:"signs",type:"i32",length:l.length},{name:"steps",type:"u32",length:a.length}],w=[{type:12,data:y},{type:12,data:s},{type:6,data:l},{type:12,data:a},...K(e[0].dims,d)],x=$=>`
      ${$.registerUniforms(g).declareVariables(h,c)}
        ${Ml(h,c,r)}
        ${$.mainStart()}
          ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
          let output_indices = ${c.offsetToIndices("global_idx")};
          let input_indices = calculateInputIndices(output_indices);
          ${c.setByOffset("global_idx",h.getByIndices("input_indices"))}
      }`;return{name:"Slice",shaderCache:{hint:`${l.length}_${s.length}_${a.length}`,inputDependencies:["rank"]},getShaderSource:x,getRunData:()=>({outputs:[f],dispatchGroup:{x:Math.ceil(i/64)},programUniforms:w})}},lf=(e,t)=>{Ol(e.inputs,t);let r=Rl(e.inputs,t);e.compute(Bl(e.inputs,r),{inputs:[0]})},df=e=>{let t=e.starts,r=e.ends,i=e.axes;return pe({starts:t,ends:r,axes:i})}}),Nl,Dl,pf,cf,Cg=P(()=>{"use strict";J(),ie(),we(),ft(),ae(),Nl=e=>{if(!e||e.length!==1)throw new Error("Softmax op requires 1 input.")},Dl=(e,t)=>{let r=e.inputs[0],i=r.dims,n=z.size(i),a=i.length,s=z.normalizeAxis(t.axis,a),u=s<i.length-1,l,d=[];u?(d=Array.from({length:a},(C,O)=>O),d[s]=a-1,d[a-1]=s,l=e.compute(Oe(r,d),{inputs:[r],outputs:[-1]})[0]):l=r;let f=l.dims,c=f[a-1],h=n/c,y=_e(c),g=c/y,w=64;h===1&&(w=256);let x=(C,O)=>O===4?`max(max(${C}.x, ${C}.y), max(${C}.z, ${C}.w))`:O===2?`max(${C}.x, ${C}.y)`:O===3?`max(max(${C}.x, ${C}.y), ${C}.z)`:C,$=M("x",l.dataType,l.dims,y),_=j("result",l.dataType,l.dims,y),T=$.type.value,S=xe(l.dataType)==="f32"?`var threadMax = ${T}(-3.402823e+38f);`:`var threadMax = ${T}(-65504.0h);`,k=C=>`
      var<workgroup> rowMaxShared : ${T};
      var<workgroup> rowSumShared : ${T};
      var<workgroup> threadShared : array<${T}, ${w}>;

      fn getValue(row: i32, col: i32, row_stride: i32) -> ${T} {
        let index = row * row_stride + col;
        return x[index];
      }

      fn setValue(row: i32, col: i32, row_stride: i32, value: ${T}) {
        let index = row * row_stride + col;
        result[index] = value;
      }
      ${C.registerUniform("packedCols","i32").declareVariables($,_)}
      ${C.mainStart(w)}
        let gindex = i32(global_idx);
        let lindex = i32(local_idx);
        const wg = ${w};
        let row = gindex / wg;
        let cols = uniforms.packedCols;
        let row_stride : i32 = uniforms.packedCols;

        // find the rows max
        ${S}
        for (var col = lindex; col < cols; col += wg) {
          let value = getValue(row, col, row_stride);
          threadMax = max(threadMax, value);
        }
        if (lindex < cols) {
          threadShared[lindex] = threadMax;
        }
        workgroupBarrier();

        var reduceSize = min(cols, wg);
        for (var currSize = reduceSize >> 1;  currSize > 0; currSize = reduceSize >> 1) {
          reduceSize = currSize + (reduceSize & 1);
          if (lindex < currSize) {
            threadShared[lindex] = max(threadShared[lindex], threadShared[lindex + reduceSize]);
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowMaxShared = ${T}(${x("threadShared[0]",y)});
        }
        workgroupBarrier();

        // find the rows sum
        var threadSum = ${T}(0.0);
        for (var col = lindex; col < cols; col += wg) {
          let subExp = exp(getValue(row, col, row_stride) - rowMaxShared);
          threadSum += subExp;
        }
        threadShared[lindex] = threadSum;
        workgroupBarrier();

        for (var currSize = wg >> 1;  currSize > 0; currSize = currSize >> 1) {
          if (lindex < currSize) {
            threadShared[lindex] = threadShared[lindex] + threadShared[lindex + currSize];
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowSumShared = ${T}(${ct("threadShared[0]",y)});
        }
        workgroupBarrier();

        // calculate final value for each element in the row
        for (var col = lindex; col < cols; col += wg) {
          let value = exp(getValue(row, col, row_stride) - rowMaxShared) / rowSumShared;
          setValue(row, col, row_stride, value);
        }
      }`,E=e.compute({name:"Softmax",shaderCache:{hint:`${y};${w}`,inputDependencies:["type"]},getRunData:()=>({outputs:[{dims:f,dataType:l.dataType}],dispatchGroup:{x:h},programUniforms:[{type:6,data:g}]}),getShaderSource:k},{inputs:[l],outputs:[u?-1:0]})[0];u&&e.compute(Oe(E,d),{inputs:[E]})},pf=(e,t)=>{Nl(e.inputs),Dl(e,t)},cf=e=>pe({axis:e.axis})}),an,Pl,Ll,Ul,ff,zg=P(()=>{"use strict";J(),ie(),ae(),an=e=>Array.from(e.getBigInt64Array(),Number),Pl=e=>{if(!e||e.length!==2)throw new Error("Tile requires 2 inputs.");if(e[0].dataType!==1&&e[0].dataType!==10&&e[0].dataType!==6&&e[0].dataType!==12)throw new Error("Tile only support float, float16, int32, and uint32 data types");if(e[1].dataType!==7)throw new Error("Tile `repeats` input should be of int64 data type");if(e[1].dims.length!==1)throw new Error("Tile `repeats` input should be 1-D");if(an(e[1]).length!==e[0].dims.length)throw new Error("Tile `repeats` input should have same number of elements as rank of input data tensor")},Ll=(e,t)=>{let r=[];for(let i=0;i<e.length;++i)r.push(e[i]*t[i]);return r},Ul=(e,t)=>{let r=e[0].dims,i=t??an(e[1]),n=Ll(r,i),a=z.size(n),s=e[0].dataType,u=M("input",s,r.length),l=j("output",s,n.length),d=f=>`
      const inputShape = ${u.indices(...r)};
      ${f.registerUniform("output_size","u32").declareVariables(u,l)}
      ${f.mainStart()}
      ${f.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let output_indices = ${l.offsetToIndices("global_idx")};
      var input_indices: ${u.type.indices};
      for (var i = 0; i < ${r.length}; i++) {
        let input_dim_i = ${u.indicesGet("uniforms.input_shape","i")};
        let input_dim_value = ${l.indicesGet("output_indices","i")}  % input_dim_i;

        ${u.indicesSet("input_indices","i","input_dim_value")}
      }
      ${l.setByOffset("global_idx",u.getByIndices("input_indices"))}
    }`;return{name:"Tile",shaderCache:{hint:`${i}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:n,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:[{type:12,data:a},...K(e[0].dims,n)]}),getShaderSource:d}},ff=e=>{Pl(e.inputs),e.compute(Ul(e.inputs),{inputs:[0]})}}),Wl,ql,hf,Ag=P(()=>{"use strict";J(),ie(),ae(),Wl=(e,t,r,i,n)=>{let a=j("output_data",n,r.length,4),s=M("a_data",t[1].dataType,t[1].dims.length,4),u=M("b_data",t[2].dataType,t[2].dims.length,4),l=M("c_data",t[0].dataType,t[0].dims.length,4),d,f=(c,h,y)=>`select(${h}, ${c}, ${y})`;if(!i)d=a.setByOffset("global_idx",f(s.getByOffset("global_idx"),u.getByOffset("global_idx"),l.getByOffset("global_idx")));else{let c=(h,y,g="")=>{let w=`a_data[index_a${y}][component_a${y}]`,x=`b_data[index_b${y}][component_b${y}]`,$=`bool(c_data[index_c${y}] & (0xffu << (component_c${y} * 8)))`;return`
            let output_indices${y} = ${a.offsetToIndices(`global_idx * 4u + ${y}u`)};
            let offset_a${y} = ${s.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let offset_b${y} = ${u.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let offset_c${y} = ${l.broadcastedIndicesToOffset(`output_indices${y}`,a)};
            let index_a${y} = offset_a${y} / 4u;
            let index_b${y} = offset_b${y} / 4u;
            let index_c${y} = offset_c${y} / 4u;
            let component_a${y} = offset_a${y} % 4u;
            let component_b${y} = offset_b${y} % 4u;
            let component_c${y} = offset_c${y} % 4u;
            ${h}[${y}] = ${g}(${f(w,x,$)});
          `};n===9?d=`
            var data = vec4<u32>(0);
            ${c("data",0,"u32")}
            ${c("data",1,"u32")}
            ${c("data",2,"u32")}
            ${c("data",3,"u32")}
            output_data[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:d=`
            ${c("output_data[global_idx]",0)}
            ${c("output_data[global_idx]",1)}
            ${c("output_data[global_idx]",2)}
            ${c("output_data[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(l,s,u,a)}
        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${d}
      }`},ql=e=>{let t=e[1].dims,r=e[2].dims,i=e[0].dims,n=e[1].dataType,a=!(z.areEqual(t,r)&&z.areEqual(r,i)),s=t,u=z.size(t);if(a){let d=Bt.calcShape(Bt.calcShape(t,r,!1),i,!1);if(!d)throw new Error("Can't perform where op on the given tensors");s=d,u=z.size(s)}let l=Math.ceil(u/4);return{name:"Where",shaderCache:{inputDependencies:["rank","rank","rank"]},getShaderSource:d=>Wl(d,e,s,a,n),getRunData:()=>({outputs:[{dims:s,dataType:n}],dispatchGroup:{x:Math.ceil(u/64/4)},programUniforms:[{type:12,data:l},...K(i,t,r,s)]})}},hf=e=>{e.compute(ql(e.inputs))}}),mf,Og=P(()=>{"use strict";Hm(),Wn(),Gm(),Km(),Xm(),Zm(),Qm(),rg(),ng(),ag(),sg(),og(),ug(),lg(),dg(),pg(),cg(),fg(),hg(),mg(),gg(),yg(),_g(),bg(),wg(),Rc(),$g(),vg(),xg(),Tg(),Sg(),Un(),kg(),Pc(),Ig(),Eg(),Cg(),Nc(),zg(),ft(),qn(),Ag(),mf=new Map([["Abs",[op]],["Acos",[up]],["Acosh",[lp]],["Add",[Fp]],["ArgMax",[ip,gn]],["ArgMin",[rp,gn]],["Asin",[dp]],["Asinh",[pp]],["Atan",[cp]],["Atanh",[fp]],["Attention",[np]],["AveragePool",[Gc,Hc]],["BatchNormalization",[ap]],["BiasAdd",[sp]],["BiasSplitGelu",[qp]],["Cast",[mp,hp]],["Ceil",[yp]],["Clip",[gp]],["Concat",[Jp,ec]],["Conv",[vn,$n]],["ConvTranspose",[dc,lc]],["Cos",[_p]],["Cosh",[bp]],["CumSum",[pc,cc]],["DepthToSpace",[fc,hc]],["DequantizeLinear",[ef,tf]],["Div",[jp]],["Einsum",[mc,gc]],["Elu",[wp,tr]],["Equal",[Vp]],["Erf",[$p]],["Exp",[vp]],["Expand",[yc]],["FastGelu",[_c]],["Floor",[xp]],["FusedConv",[vn,$n]],["Gather",[wc,bc]],["GatherElements",[kc,Sc]],["GatherBlockQuantized",[xc,Tc]],["GatherND",[$c,vc]],["Gelu",[Tp]],["Gemm",[Ec,Ic]],["GlobalAveragePool",[Xc,Kc]],["GlobalMaxPool",[Jc,Yc]],["Greater",[Xp]],["GreaterOrEqual",[Qp]],["GridSample",[Cc,zc]],["GroupQueryAttention",[Lc]],["HardSigmoid",[Op,Ap]],["InstanceNormalization",[Uc]],["LayerNormalization",[Wc]],["LeakyRelu",[Sp,tr]],["Less",[Zp]],["LessOrEqual",[Yp]],["Log",[Up]],["MatMul",[qc]],["MatMulNBits",[Fc,jc]],["MaxPool",[Zc,Qc]],["Mul",[Hp]],["MultiHeadAttention",[Oc,Ac]],["Neg",[Ip]],["Not",[kp]],["Pad",[Vc]],["Pow",[Gp]],["QuickGelu",[Wp,tr]],["Range",[rf]],["Reciprocal",[Ep]],["ReduceMin",[Qd]],["ReduceMean",[Hd]],["ReduceMax",[Zd]],["ReduceSum",[Jd]],["ReduceProd",[Yd]],["ReduceL1",[Gd]],["ReduceL2",[Kd]],["ReduceLogSum",[tp]],["ReduceLogSumExp",[Xd]],["ReduceSumSquare",[ep]],["Relu",[Cp]],["Resize",[sf,of]],["RotaryEmbedding",[Dc]],["ScatterND",[af,nf]],["Sigmoid",[zp]],["Sin",[Rp]],["Sinh",[Mp]],["Slice",[lf,df]],["SkipLayerNormalization",[uf]],["Split",[Mc,Bc]],["Sqrt",[Bp]],["Softmax",[pf,cf]],["Sub",[Kp]],["Tan",[Np]],["Tanh",[Dp]],["ThresholdedRelu",[Lp,tr]],["Tile",[ff]],["Transpose",[Md,Bd]],["Where",[hf]]])}),gf,Rg=P(()=>{"use strict";Ve(),rt(),ae(),gf=class{constructor(e){this.backend=e,this.repo=new Map,this.attributesBound=!1}getArtifact(e){return this.repo.get(e)}setArtifact(e,t){this.repo.set(e,t)}run(e,t,r,i,n){Qe(e.programInfo.name);let a=this.backend.device,s=this.backend.getComputePassEncoder();this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2);let u=[];for(let d of t)u.push({binding:u.length,resource:{buffer:d.buffer}});for(let d of r)u.push({binding:u.length,resource:{buffer:d.buffer}});n&&u.push({binding:u.length,resource:n});let l=a.createBindGroup({layout:e.computePipeline.getBindGroupLayout(0),entries:u,label:e.programInfo.name});if(this.backend.sessionStatus==="capturing"){let d={kernelId:this.backend.currentKernelId,computePipeline:e.computePipeline,bindGroup:l,dispatchGroup:i};this.backend.capturedCommandList.get(this.backend.currentSessionId).push(d)}s.setPipeline(e.computePipeline),s.setBindGroup(0,l),s.dispatchWorkgroups(...i),this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2+1),this.backend.pendingDispatchNumber++,(this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber||this.backend.queryType==="at-passes")&&this.backend.endComputePass(),this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber&&this.backend.flush(),je(e.programInfo.name)}dispose(){}build(e,t){Qe(e.name);let r=this.backend.device,i=[];[{feature:"shader-f16",extension:"f16"},{feature:"subgroups",extension:"subgroups"}].forEach(d=>{r.features.has(d.feature)&&i.push(`enable ${d.extension};`)});let n=Rd(t,this.backend.device.limits),a=e.getShaderSource(n),s=`${i.join(`
`)}
${n.additionalImplementations}
${a}`,u=r.createShaderModule({code:s,label:e.name});ue("verbose",()=>`[WebGPU] ${e.name} shader code: ${s}`);let l=r.createComputePipeline({compute:{module:u,entryPoint:"main"},layout:"auto",label:e.name});return je(e.name),{programInfo:e,computePipeline:l,uniformVariablesInfo:n.variablesInfo}}normalizeDispatchGroupSize(e){let t=typeof e=="number"?e:e.x,r=typeof e=="number"?1:e.y||1,i=typeof e=="number"?1:e.z||1,n=this.backend.device.limits.maxComputeWorkgroupsPerDimension;if(t<=n&&r<=n&&i<=n)return[t,r,i];let a=t*r*i,s=Math.ceil(Math.sqrt(a));if(s>n){if(s=Math.ceil(Math.cbrt(a)),s>n)throw new Error("Total dispatch size exceeds WebGPU maximum.");return[s,s,s]}else return[s,s,1]}}}),yf={};Dt(yf,{WebGpuBackend:()=>_f});var Fl,jl,Vl,_f,Mg=P(()=>{"use strict";Ve(),J(),rt(),Ed(),jm(),Og(),Rg(),Fl=(e,t)=>{if(t.length!==e.length)throw new Error(`inputDependencies length ${t.length} is not equal to inputTensors length ${e.length}.`);let r=[];for(let i=0;i<e.length;++i){let n=e[i].dataType;switch(t[i]){case"none":{r.push("");break}case"type":{r.push(`${n}`);break}case"rank":{let a=e[i].dims.length;r.push(`${n};${a}`);break}case"dims":{let a=e[i].dims.join(",");r.push(`${n};${a}`);break}default:throw new Error(`unsupported input dependency: ${t[i]}`)}}return r.join("|")},jl=(e,t,r)=>{let i=e.name;return e.shaderCache?.hint&&(i+="["+e.shaderCache.hint+"]"),i+=":"+r+`:${Fl(t,e.shaderCache?.inputDependencies??new Array(t.length).fill("dims"))}`,i},Vl=class{constructor(e){e&&(this.architecture=e.architecture,this.vendor=e.vendor)}isArchitecture(e){return this.architecture===e}isVendor(e){return this.vendor===e}},_f=class{constructor(){this.currentSessionId=null,this.currentKernelId=null,this.commandEncoder=null,this.computePassEncoder=null,this.maxDispatchNumber=16,this.pendingDispatchNumber=0,this.pendingKernels=[],this.pendingQueries=new Map,this.sessionStatus="default",this.capturedCommandList=new Map,this.capturedPendingKernels=new Map,this.sessionExternalDataMapping=new Map}get currentKernelCustomData(){if(this.currentKernelId===null)throw new Error("currentKernelCustomData(): currentKernelId is null. (should not happen)");let e=this.kernelCustomData.get(this.currentKernelId);return e||(e={},this.kernelCustomData.set(this.currentKernelId,e)),e}async initialize(e,t){this.env=e;let r=[],i={requiredLimits:{maxComputeWorkgroupStorageSize:t.limits.maxComputeWorkgroupStorageSize,maxComputeWorkgroupsPerDimension:t.limits.maxComputeWorkgroupsPerDimension,maxStorageBufferBindingSize:t.limits.maxStorageBufferBindingSize,maxBufferSize:t.limits.maxBufferSize,maxComputeInvocationsPerWorkgroup:t.limits.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupSizeX:t.limits.maxComputeWorkgroupSizeX,maxComputeWorkgroupSizeY:t.limits.maxComputeWorkgroupSizeY,maxComputeWorkgroupSizeZ:t.limits.maxComputeWorkgroupSizeZ},requiredFeatures:r},n=a=>t.features.has(a)&&r.push(a)&&!0;n("chromium-experimental-timestamp-query-inside-passes")||n("timestamp-query"),n("shader-f16"),n("subgroups"),this.device=await t.requestDevice(i),this.adapterInfo=new Vl(t.info||await t.requestAdapterInfo()),this.gpuDataManager=Ad(this),this.programManager=new gf(this),this.kernels=new Map,this.kernelPersistentData=new Map,this.kernelCustomData=new Map,Nn(e.logLevel,!!e.debug),this.device.onuncapturederror=a=>{a.error instanceof GPUValidationError&&console.error(`An uncaught WebGPU validation error was raised: ${a.error.message}`)},Object.defineProperty(this.env.webgpu,"device",{value:this.device,writable:!1,enumerable:!0,configurable:!1}),Object.defineProperty(this.env.webgpu,"adapter",{value:t,writable:!1,enumerable:!0,configurable:!1}),this.setQueryType()}dispose(){typeof this.querySet<"u"&&this.querySet.destroy(),this.gpuDataManager.dispose()}getCommandEncoder(){return this.commandEncoder||(this.commandEncoder=this.device.createCommandEncoder()),this.commandEncoder}getComputePassEncoder(){if(!this.computePassEncoder){let e=this.getCommandEncoder(),t={};this.queryType==="at-passes"&&(t.timestampWrites={querySet:this.querySet,beginningOfPassWriteIndex:this.pendingDispatchNumber*2,endOfPassWriteIndex:this.pendingDispatchNumber*2+1}),this.computePassEncoder=e.beginComputePass(t)}return this.computePassEncoder}endComputePass(){this.computePassEncoder&&(this.computePassEncoder.end(),this.computePassEncoder=null)}flush(){if(!this.commandEncoder)return;Qe(),this.endComputePass();let e;this.queryType!=="none"&&(this.commandEncoder.resolveQuerySet(this.querySet,0,this.pendingDispatchNumber*2,this.queryResolveBuffer,0),e=this.device.createBuffer({size:this.pendingDispatchNumber*2*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.pendingQueries.set(e,this.pendingKernels),this.pendingKernels=[],this.commandEncoder.copyBufferToBuffer(this.queryResolveBuffer,0,e,0,this.pendingDispatchNumber*2*8)),this.device.queue.submit([this.commandEncoder.finish()]),this.gpuDataManager.refreshPendingBuffers(),this.commandEncoder=null,this.pendingDispatchNumber=0,this.queryType!=="none"&&e.mapAsync(GPUMapMode.READ).then(()=>{let t=new BigUint64Array(e.getMappedRange()),r=this.pendingQueries.get(e);for(let i=0;i<t.length/2;i++){let n=r[i],a=n.kernelId,s=this.kernels.get(a),u=s.kernelType,l=s.kernelName,d=n.programName,f=n.inputTensorViews,c=n.outputTensorViews,h=t[i*2],y=t[i*2+1];typeof this.queryTimeBase>"u"&&(this.queryTimeBase=h);let g=Number(h-this.queryTimeBase),w=Number(y-this.queryTimeBase);if(!Number.isSafeInteger(g)||!Number.isSafeInteger(w))throw new RangeError("incorrect timestamp range");if(this.env.webgpu.profiling?.ondata)this.env.webgpu.profiling.ondata({version:1,inputsMetadata:f.map(x=>({dims:x.dims,dataType:tt(x.dataType)})),outputsMetadata:c.map(x=>({dims:x.dims,dataType:tt(x.dataType)})),kernelId:a,kernelType:u,kernelName:l,programName:d,startTime:g,endTime:w});else{let x="";f.forEach((_,T)=>{x+=`input[${T}]: [${_.dims}] | ${tt(_.dataType)}, `});let $="";c.forEach((_,T)=>{$+=`output[${T}]: [${_.dims}] | ${tt(_.dataType)}, `}),console.log(`[profiling] kernel "${a}|${u}|${l}|${d}" ${x}${$}execution time: ${w-g} ns`)}Mr("GPU",`${d}::${h}::${y}`)}e.unmap(),this.pendingQueries.delete(e)}),je()}run(e,t,r,i,n,a){Qe(e.name);let s=[];for(let _=0;_<t.length;++_){let T=t[_].data;if(T===0)continue;let S=this.gpuDataManager.get(T);if(!S)throw new Error(`no GPU data for input: ${T}`);s.push(S)}let{outputs:u,dispatchGroup:l,programUniforms:d}=e.getRunData(t),f=r.length===0?u.map((_,T)=>T):r;if(f.length!==u.length)throw new Error(`Output size ${f.length} must be equal to ${u.length}.`);let c=[],h=[];for(let _=0;_<u.length;++_){if(!Number.isInteger(f[_])||f[_]<-3||f[_]>=a)throw new Error(`Invalid output index: ${f[_]}`);if(f[_]===-3)continue;let T=f[_]===-1,S=f[_]===-2,k=T||S?n(u[_].dataType,u[_].dims):i(f[_],u[_].dataType,u[_].dims);if(c.push(k),k.data===0)continue;let E=this.gpuDataManager.get(k.data);if(!E)throw new Error(`no GPU data for output: ${k.data}`);if(T&&this.temporaryData.push(E),S){let C=this.kernelPersistentData.get(this.currentKernelId);C||(C=[],this.kernelPersistentData.set(this.currentKernelId,C)),C.push(E)}h.push(E)}if(s.length!==t.length||h.length!==c.length){if(h.length===0)return je(e.name),c;throw new Error(`Program ${e.name} has zero-sized tensor(s) in inputs or outputs. This is not supported now.`)}let y;if(d){let _=0,T=[];d.forEach(C=>{let O=typeof C.data=="number"?[C.data]:C.data;if(O.length===0)return;let N=C.type===10?2:4,F,X;C.type===10?(X=O.length>4?16:O.length>2?8:O.length*N,F=O.length>4?16:N*O.length):(X=O.length<=2?O.length*N:16,F=16),_=Math.ceil(_/X)*X,T.push(_);let G=C.type===10?8:4;_+=O.length>4?Math.ceil(O.length/G)*F:O.length*N});let S=16;_=Math.ceil(_/S)*S;let k=new ArrayBuffer(_);d.forEach((C,O)=>{let N=T[O],F=typeof C.data=="number"?[C.data]:C.data;if(C.type===6)new Int32Array(k,N,F.length).set(F);else if(C.type===12)new Uint32Array(k,N,F.length).set(F);else if(C.type===10)new Uint16Array(k,N,F.length).set(F);else if(C.type===1)new Float32Array(k,N,F.length).set(F);else throw new Error(`Unsupported uniform type: ${tt(C.type)}`)});let E=this.gpuDataManager.create(_,GPUBufferUsage.COPY_DST|GPUBufferUsage.UNIFORM);this.device.queue.writeBuffer(E.buffer,0,k,0,_),this.gpuDataManager.release(E.id),y={offset:0,size:_,buffer:E.buffer}}let g=this.programManager.normalizeDispatchGroupSize(l),w=g[1]===1&&g[2]===1,x=jl(e,t,w),$=this.programManager.getArtifact(x);if($||($=this.programManager.build(e,g),this.programManager.setArtifact(x,$),ue("info",()=>`[artifact] key: ${x}, programName: ${e.name}`)),d&&$.uniformVariablesInfo){if(d.length!==$.uniformVariablesInfo.length)throw new Error(`Uniform variables count mismatch: expect ${$.uniformVariablesInfo.length}, got ${d.length} in program "${$.programInfo.name}".`);for(let _=0;_<d.length;_++){let T=d[_],S=T.type,k=typeof T.data=="number"?1:T.data.length,[E,C]=$.uniformVariablesInfo[_];if(S!==E||k!==C)throw new Error(`Uniform variable ${_} mismatch: expect type ${E} with size ${C}, got type ${S} with size ${k} in program "${$.programInfo.name}".`)}}if(ue("info",()=>`[ProgramManager] run "${e.name}" (key=${x}) with ${g[0]}x${g[1]}x${g[2]}`),this.queryType!=="none"||this.sessionStatus==="capturing"){let _={kernelId:this.currentKernelId,programName:$.programInfo.name,inputTensorViews:t,outputTensorViews:c};this.pendingKernels.push(_),this.sessionStatus==="capturing"&&this.capturedPendingKernels.get(this.currentSessionId).push(_)}return this.programManager.run($,s,h,g,y),je(e.name),c}upload(e,t){this.gpuDataManager.upload(e,t)}memcpy(e,t){this.gpuDataManager.memcpy(e,t)}async download(e,t){await this.gpuDataManager.download(e,t)}alloc(e){return this.gpuDataManager.create(e).id}free(e){return this.gpuDataManager.release(e)}createKernel(e,t,r,i){let n=mf.get(e);if(!n)throw new Error(`kernel not implemented: ${e}`);let a={kernelType:e,kernelName:i,kernelEntry:n[0],attributes:[n[1],r]};this.kernels.set(t,a)}releaseKernel(e){let t=this.kernelPersistentData.get(e);if(t){for(let r of t)this.gpuDataManager.release(r.id);this.kernelPersistentData.delete(e)}this.kernelCustomData.delete(e),this.kernels.delete(e)}computeKernel(e,t,r){let i=this.kernels.get(e);if(!i)throw new Error(`kernel not created: ${e}`);let n=i.kernelType,a=i.kernelName,s=i.kernelEntry,u=i.attributes;if(this.currentKernelId!==null)throw new Error(`kernel "[${n}] ${a}" is not allowed to be called recursively`);this.currentKernelId=e,u[0]&&(u[1]=u[0](u[1]),u[0]=void 0),ue("info",()=>`[WebGPU] Start to run kernel "[${n}] ${a}"...`);let l=this.env.debug;this.temporaryData=[];try{return l&&this.device.pushErrorScope("validation"),s(t,u[1]),0}catch(d){return r.push(Promise.resolve(`[WebGPU] Kernel "[${n}] ${a}" failed. ${d}`)),1}finally{l&&r.push(this.device.popErrorScope().then(d=>d?`GPU validation error for kernel "[${n}] ${a}": ${d.message}`:null));for(let d of this.temporaryData)this.gpuDataManager.release(d.id);this.temporaryData=[],this.currentKernelId=null}}registerBuffer(e,t,r,i){let n=this.sessionExternalDataMapping.get(e);n||(n=new Map,this.sessionExternalDataMapping.set(e,n));let a=n.get(t),s=this.gpuDataManager.registerExternalBuffer(r,i,a);return n.set(t,[s,r]),s}unregisterBuffers(e){let t=this.sessionExternalDataMapping.get(e);t&&(t.forEach(r=>this.gpuDataManager.unregisterExternalBuffer(r[0])),this.sessionExternalDataMapping.delete(e))}getBuffer(e){let t=this.gpuDataManager.get(e);if(!t)throw new Error(`no GPU data for buffer: ${e}`);return t.buffer}createDownloader(e,t,r){return async()=>{let i=await fn(this,e,t);return Dn(i.buffer,r)}}writeTimestamp(e){this.queryType==="inside-passes"&&this.computePassEncoder.writeTimestamp(this.querySet,e)}setQueryType(){this.queryType="none",(this.env.webgpu.profiling?.mode==="default"||(typeof this.env.trace>"u"?this.env.wasm.trace:this.env.trace))&&(this.device.features.has("chromium-experimental-timestamp-query-inside-passes")?this.queryType="inside-passes":this.device.features.has("timestamp-query")&&(this.queryType="at-passes"),this.queryType!=="none"&&typeof this.querySet>"u"&&(this.querySet=this.device.createQuerySet({type:"timestamp",count:this.maxDispatchNumber*2}),this.queryResolveBuffer=this.device.createBuffer({size:this.maxDispatchNumber*2*8,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.QUERY_RESOLVE})))}captureBegin(){ue("info","captureBegin"),this.capturedCommandList.get(this.currentSessionId)||this.capturedCommandList.set(this.currentSessionId,[]),this.capturedPendingKernels.get(this.currentSessionId)||this.capturedPendingKernels.set(this.currentSessionId,[]),this.flush(),this.sessionStatus="capturing"}captureEnd(){ue("info","captureEnd"),this.flush(),this.sessionStatus="default"}replay(){ue("info","replay"),this.sessionStatus="replaying";let e=this.capturedCommandList.get(this.currentSessionId),t=this.capturedPendingKernels.get(this.currentSessionId),r=e.length;this.pendingKernels=[];for(let i=0;i<r;i++){let n=this.getComputePassEncoder(),a=e[i];this.writeTimestamp(this.pendingDispatchNumber*2),n.setPipeline(a.computePipeline),n.setBindGroup(0,a.bindGroup),n.dispatchWorkgroups(...a.dispatchGroup),this.writeTimestamp(this.pendingDispatchNumber*2+1),this.pendingDispatchNumber++,this.queryType!=="none"&&this.pendingKernels.push(t[i]),(this.pendingDispatchNumber>=this.maxDispatchNumber||this.queryType==="at-passes")&&this.endComputePass(),this.pendingDispatchNumber>=this.maxDispatchNumber&&this.flush()}this.flush(),this.sessionStatus="default"}onCreateSession(){this.gpuDataManager.onCreateSession()}onReleaseSession(e){this.unregisterBuffers(e),this.capturedCommandList.has(e)&&this.capturedCommandList.delete(e),this.capturedPendingKernels.has(e)&&this.capturedPendingKernels.delete(e),this.gpuDataManager.onReleaseSession(e)}onRunStart(e){this.currentSessionId=e,this.setQueryType()}}}),bf={};Dt(bf,{init:()=>wf});var Cr,Hl,wf,Bg=P(()=>{"use strict";J(),rt(),ie(),Fm(),Cr=class $f{constructor(t,r,i,n){this.module=t,this.dataType=r,this.data=i,this.dims=n}getFloat32Array(){if(this.dataType!==1)throw new Error("Invalid data type");let t=z.size(this.dims);return t===0?new Float32Array:new Float32Array(this.module.HEAP8.buffer,this.data,t)}getBigInt64Array(){if(this.dataType!==7)throw new Error("Invalid data type");let t=z.size(this.dims);return t===0?new BigInt64Array:new BigInt64Array(this.module.HEAP8.buffer,this.data,t)}getInt32Array(){if(this.dataType!==6)throw new Error("Invalid data type");let t=z.size(this.dims);return t===0?new Int32Array:new Int32Array(this.module.HEAP8.buffer,this.data,t)}getUint16Array(){if(this.dataType!==10&&this.dataType!==4)throw new Error("Invalid data type");let t=z.size(this.dims);return t===0?new Uint16Array:new Uint16Array(this.module.HEAP8.buffer,this.data,t)}reshape(t){if(z.size(t)!==z.size(this.dims))throw new Error("Invalid new shape");return new $f(this.module,this.dataType,this.data,t)}},Hl=class{constructor(e,t,r){this.module=e,this.backend=t,this.customDataOffset=0,this.customDataSize=0,this.adapterInfo=t.adapterInfo;let i=e.PTR_SIZE,n=r/e.PTR_SIZE,a=i===4?"i32":"i64";this.opKernelContext=Number(e.getValue(i*n++,a));let s=Number(e.getValue(i*n++,a));this.outputCount=Number(e.getValue(i*n++,a)),this.customDataOffset=Number(e.getValue(i*n++,"*")),this.customDataSize=Number(e.getValue(i*n++,a));let u=[];for(let l=0;l<s;l++){let d=Number(e.getValue(i*n++,a)),f=Number(e.getValue(i*n++,"*")),c=Number(e.getValue(i*n++,a)),h=[];for(let y=0;y<c;y++)h.push(Number(e.getValue(i*n++,a)));u.push(new Cr(e,d,f,h))}this.inputs=u}get kernelCustomData(){return this.backend.currentKernelCustomData}get customDataBuffer(){return this.module.HEAPU8.subarray(this.customDataOffset,this.customDataOffset+this.customDataSize)}compute(e,t){let r=t?.inputs?.map(s=>typeof s=="number"?this.inputs[s]:s)??this.inputs,i=t?.outputs??[],n=(s,u,l)=>new Cr(this.module,u,this.output(s,l),l),a=(s,u)=>{let l=$t(s,u);if(!l)throw new Error(`Unsupported data type: ${s}`);let d=l>0?this.backend.gpuDataManager.create(l).id:0;return new Cr(this.module,s,d,u)};return this.backend.run(e,r,i,n,a,this.outputCount)}output(e,t){let r=this.module.stackSave();try{let i=this.module.PTR_SIZE,n=i===4?"i32":"i64",a=this.module.stackAlloc((1+t.length)*i);this.module.setValue(a,t.length,n);for(let s=0;s<t.length;s++)this.module.setValue(a+i*(s+1),t[s],n);return this.module._JsepOutput(this.opKernelContext,e,a)}catch(i){throw new Error(`Failed to generate kernel's output[${e}] with dims [${t}]. If you are running with pre-allocated output, please make sure the output type/dims are correct. Error: ${i}`)}finally{this.module.stackRestore(r)}}},wf=async(e,t,r,i)=>{let n=t.jsepInit;if(!n)throw new Error("Failed to initialize JSEP. The WebAssembly module is not built with JSEP support.");if(e==="webgpu"){let a=(Mg(),nr(yf)).WebGpuBackend,s=new a;await s.initialize(r,i),n("webgpu",[s,u=>s.alloc(Number(u)),u=>s.free(u),(u,l,d,f=!1)=>{if(f)ue("verbose",()=>`[WebGPU] jsepCopyGpuToGpu: src=${Number(u)}, dst=${Number(l)}, size=${Number(d)}`),s.memcpy(Number(u),Number(l));else{ue("verbose",()=>`[WebGPU] jsepCopyCpuToGpu: dataOffset=${Number(u)}, gpuDataId=${Number(l)}, size=${Number(d)}`);let c=t.HEAPU8.subarray(Number(u>>>0),Number(u>>>0)+Number(d));s.upload(Number(l),c)}},async(u,l,d)=>{ue("verbose",()=>`[WebGPU] jsepCopyGpuToCpu: gpuDataId=${u}, dataOffset=${l}, size=${d}`),await s.download(Number(u),()=>t.HEAPU8.subarray(Number(l)>>>0,Number(l+d)>>>0))},(u,l,d)=>s.createKernel(u,Number(l),d,t.UTF8ToString(t._JsepGetNodeName(Number(l)))),u=>s.releaseKernel(u),(u,l,d,f)=>{ue("verbose",()=>`[WebGPU] jsepRun: sessionHandle=${d}, kernel=${u}, contextDataOffset=${l}`);let c=new Hl(t,s,Number(l));return s.computeKernel(Number(u),c,f)},()=>s.captureBegin(),()=>s.captureEnd(),()=>s.replay()])}else{let a=new zd(r);n("webnn",[a,()=>a.reserveTensorId(),s=>a.releaseTensorId(s),async(s,u,l,d,f)=>a.ensureTensor(s,u,l,d,f),(s,u)=>{a.uploadTensor(s,u)},async(s,u)=>a.downloadTensor(s,u)])}}}),Gl,Kn,Xn,dt,Kl,sn,Wr,Zn,Qn,on,Yn,Jn,ea,vf=P(()=>{"use strict";Um(),Wm(),J(),St(),An(),Td(),Gl=(e,t)=>{ge()._OrtInit(e,t)!==0&&ce("Can't initialize onnxruntime.")},Kn=async e=>{Gl(e.wasm.numThreads,Nr(e.logLevel))},Xn=async(e,t)=>{ge().asyncInit?.();{let r=(Bg(),nr(bf)).init;if(t==="webgpu"){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not supported in current environment");let i=e.webgpu.adapter;if(i){if(typeof i.limits!="object"||typeof i.features!="object"||typeof i.requestDevice!="function")throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.")}else{let n=e.webgpu.powerPreference;if(n!==void 0&&n!=="low-power"&&n!=="high-performance")throw new Error(`Invalid powerPreference setting: "${n}"`);let a=e.webgpu.forceFallbackAdapter;if(a!==void 0&&typeof a!="boolean")throw new Error(`Invalid forceFallbackAdapter setting: "${a}"`);if(i=await navigator.gpu.requestAdapter({powerPreference:n,forceFallbackAdapter:a}),!i)throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.')}await r("webgpu",ge(),e,i)}if(t==="webnn"){if(typeof navigator>"u"||!navigator.ml)throw new Error("WebNN is not supported in current environment");await r("webnn",ge(),e)}}},dt=new Map,Kl=e=>{let t=ge(),r=t.stackSave();try{let i=t.PTR_SIZE,n=t.stackAlloc(2*i);t._OrtGetInputOutputCount(e,n,n+i)!==0&&ce("Can't get session input/output count.");let a=i===4?"i32":"i64";return[Number(t.getValue(n,a)),Number(t.getValue(n+i,a))]}finally{t.stackRestore(r)}},sn=(e,t)=>{let r=ge(),i=r.stackSave(),n=0;try{let a=r.PTR_SIZE,s=r.stackAlloc(2*a);r._OrtGetInputOutputMetadata(e,t,s,s+a)!==0&&ce("Can't get session input/output metadata.");let u=Number(r.getValue(s,"*"));n=Number(r.getValue(s+a,"*"));let l=r.HEAP32[n/4];if(l===0)return[u,0];let d=r.HEAPU32[n/4+1],f=[];for(let c=0;c<d;c++){let h=Number(r.getValue(n+8+c*a,"*"));f.push(h!==0?r.UTF8ToString(h):Number(r.getValue(n+8+(c+d)*a,"*")))}return[u,l,f]}finally{r.stackRestore(i),n!==0&&r._OrtFree(n)}},Wr=e=>{let t=ge(),r=t._malloc(e.byteLength);if(r===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);return t.HEAPU8.set(e,r),[r,e.byteLength]},Zn=async(e,t)=>{let r,i,n=ge();Array.isArray(e)?[r,i]=e:e.buffer===n.HEAPU8.buffer?[r,i]=[e.byteOffset,e.byteLength]:[r,i]=Wr(e);let a=0,s=0,u=0,l=[],d=[],f=[];try{if([s,l]=await xd(t),t?.externalData&&n.mountExternalData){let S=[];for(let k of t.externalData){let E=typeof k=="string"?k:k.path;S.push(Bn(typeof k=="string"?k:k.data).then(C=>{n.mountExternalData(E,C)}))}await Promise.all(S)}for(let S of t?.executionProviders??[])if((typeof S=="string"?S:S.name)==="webnn"){if(n.shouldTransferToMLTensor=!1,typeof S!="string"){let k=S,E=k?.context,C=k?.gpuDevice,O=k?.deviceType,N=k?.powerPreference;E?n.currentContext=E:C?n.currentContext=await n.webnnCreateMLContext(C):n.currentContext=await n.webnnCreateMLContext({deviceType:O,powerPreference:N})}else n.currentContext=await n.webnnCreateMLContext();break}a=await n._OrtCreateSession(r,i,s),n.webgpuOnCreateSession?.(a),a===0&&ce("Can't create a session."),n.jsepOnCreateSession?.(),n.currentContext&&(n.webnnRegisterMLContext(a,n.currentContext),n.currentContext=void 0,n.shouldTransferToMLTensor=!0);let[c,h]=Kl(a),y=!!t?.enableGraphCapture,g=[],w=[],x=[],$=[],_=[];for(let S=0;S<c;S++){let[k,E,C]=sn(a,S);k===0&&ce("Can't get an input name."),d.push(k);let O=n.UTF8ToString(k);g.push(O),x.push(E===0?{name:O,isTensor:!1}:{name:O,isTensor:!0,type:tt(E),shape:C})}for(let S=0;S<h;S++){let[k,E,C]=sn(a,S+c);k===0&&ce("Can't get an output name."),f.push(k);let O=n.UTF8ToString(k);w.push(O),$.push(E===0?{name:O,isTensor:!1}:{name:O,isTensor:!0,type:tt(E),shape:C});{if(y&&t?.preferredOutputLocation===void 0){_.push("gpu-buffer");continue}let N=typeof t?.preferredOutputLocation=="string"?t.preferredOutputLocation:t?.preferredOutputLocation?.[O]??"cpu";if(N!=="cpu"&&N!=="cpu-pinned"&&N!=="gpu-buffer"&&N!=="ml-tensor")throw new Error(`Not supported preferred output location: ${N}.`);if(y&&N!=="gpu-buffer")throw new Error(`Not supported preferred output location: ${N}. Only 'gpu-buffer' location is supported when enableGraphCapture is true.`);_.push(N)}}let T=null;return _.some(S=>S==="gpu-buffer"||S==="ml-tensor")&&(u=n._OrtCreateBinding(a),u===0&&ce("Can't create IO binding."),T={handle:u,outputPreferredLocations:_,outputPreferredLocationsEncoded:_.map(S=>pn(S))}),dt.set(a,[a,d,f,T,y,!1]),[a,g,w,x,$]}catch(c){throw d.forEach(h=>n._OrtFree(h)),f.forEach(h=>n._OrtFree(h)),u!==0&&n._OrtReleaseBinding(u)!==0&&ce("Can't release IO binding."),a!==0&&n._OrtReleaseSession(a)!==0&&ce("Can't release session."),c}finally{n._free(r),s!==0&&n._OrtReleaseSessionOptions(s)!==0&&ce("Can't release session options."),l.forEach(c=>n._free(c)),n.unmountExternalData?.()}},Qn=e=>{let t=ge(),r=dt.get(e);if(!r)throw new Error(`cannot release session. invalid session id: ${e}`);let[i,n,a,s,u]=r;s&&(u&&t._OrtClearBoundOutputs(s.handle)!==0&&ce("Can't clear bound outputs."),t._OrtReleaseBinding(s.handle)!==0&&ce("Can't release IO binding.")),t.jsepOnReleaseSession?.(e),t.webnnOnReleaseSession?.(e),t.webgpuOnReleaseSession?.(e),n.forEach(l=>t._OrtFree(l)),a.forEach(l=>t._OrtFree(l)),t._OrtReleaseSession(i)!==0&&ce("Can't release session."),dt.delete(e)},on=async(e,t,r,i,n,a,s=!1)=>{if(!e){t.push(0);return}let u=ge(),l=u.PTR_SIZE,d=e[0],f=e[1],c=e[3],h=c,y,g;if(d==="string"&&(c==="gpu-buffer"||c==="ml-tensor"))throw new Error("String tensor is not supported on GPU.");if(s&&c!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${a} when enableGraphCapture is true.`);if(c==="gpu-buffer"){let $=e[2].gpuBuffer;g=$t(Ot(d),f);{let _=u.jsepRegisterBuffer;if(!_)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');y=_(i,a,$,g)}}else if(c==="ml-tensor"){let $=e[2].mlTensor;g=$t(Ot(d),f);let _=u.webnnRegisterMLTensor;if(!_)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');y=_(i,$,Ot(d),f)}else{let $=e[2];if(Array.isArray($)){g=l*$.length,y=u._malloc(g),r.push(y);for(let _=0;_<$.length;_++){if(typeof $[_]!="string")throw new TypeError(`tensor data at index ${_} is not a string`);u.setValue(y+_*l,Fe($[_],r),"*")}}else{let _=u.webnnIsGraphInput;if(d!=="string"&&_){let T=u.UTF8ToString(n);if(_(i,T)){let S=Ot(d);g=$t(S,f),h="ml-tensor";let k=u.webnnCreateTemporaryTensor,E=u.webnnUploadTensor;if(!k||!E)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');let C=await k(i,S,f);E(C,new Uint8Array($.buffer,$.byteOffset,$.byteLength)),y=C}else g=$.byteLength,y=u._malloc(g),r.push(y),u.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}else g=$.byteLength,y=u._malloc(g),r.push(y),u.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}}let w=u.stackSave(),x=u.stackAlloc(4*f.length);try{f.forEach((_,T)=>u.setValue(x+T*l,_,l===4?"i32":"i64"));let $=u._OrtCreateTensor(Ot(d),y,g,x,f.length,pn(h));$===0&&ce(`Can't create tensor for input/output. session=${i}, index=${a}.`),t.push($)}finally{u.stackRestore(w)}},Yn=async(e,t,r,i,n,a)=>{let s=ge(),u=s.PTR_SIZE,l=dt.get(e);if(!l)throw new Error(`cannot run inference. invalid session id: ${e}`);let d=l[0],f=l[1],c=l[2],h=l[3],y=l[4],g=l[5],w=t.length,x=i.length,$=0,_=[],T=[],S=[],k=[],E=s.stackSave(),C=s.stackAlloc(w*u),O=s.stackAlloc(w*u),N=s.stackAlloc(x*u),F=s.stackAlloc(x*u);try{[$,_]=vd(a);for(let L=0;L<w;L++)await on(r[L],T,k,e,f[t[L]],t[L],y);for(let L=0;L<x;L++)await on(n[L],S,k,e,c[i[L]],w+i[L],y);for(let L=0;L<w;L++)s.setValue(C+L*u,T[L],"*"),s.setValue(O+L*u,f[t[L]],"*");for(let L=0;L<x;L++)s.setValue(N+L*u,S[L],"*"),s.setValue(F+L*u,c[i[L]],"*");if(h&&!g){let{handle:L,outputPreferredLocations:ee,outputPreferredLocationsEncoded:oe}=h;if(f.length!==w)throw new Error(`input count from feeds (${w}) is expected to be always equal to model's input count (${f.length}).`);for(let q=0;q<w;q++){let Y=t[q];await s._OrtBindInput(L,f[Y],T[q])!==0&&ce(`Can't bind input[${q}] for session=${e}.`)}for(let q=0;q<x;q++){let Y=i[q];n[q]?.[3]?s._OrtBindOutput(L,c[Y],S[q],0)!==0&&ce(`Can't bind pre-allocated output[${q}] for session=${e}.`):s._OrtBindOutput(L,c[Y],0,oe[Y])!==0&&ce(`Can't bind output[${q}] to ${ee[q]} for session=${e}.`)}dt.set(e,[d,f,c,h,y,!0])}s.jsepOnRunStart?.(d),s.webnnOnRunStart?.(d);let X;h?X=await s._OrtRunWithBinding(d,h.handle,x,N,$):X=await s._OrtRun(d,O,C,w,F,x,N,$),X!==0&&ce("failed to call OrtRun().");let G=[];for(let L=0;L<x;L++){let ee=Number(s.getValue(N+L*u,"*"));if(ee===S[L]){G.push(n[L]);continue}let oe=s.stackSave(),q=s.stackAlloc(4*u),Y=!1,re,Q=0;try{s._OrtGetTensorData(ee,q,q+u,q+2*u,q+3*u)!==0&&ce(`Can't access output tensor data on index ${L}.`);let fe=u===4?"i32":"i64",B=Number(s.getValue(q,fe));Q=s.getValue(q+u,"*");let W=s.getValue(q+u*2,"*"),te=Number(s.getValue(q+u*3,fe)),A=[];for(let be=0;be<te;be++)A.push(Number(s.getValue(W+be*u,fe)));s._OrtFree(W)!==0&&ce("Can't free memory for tensor dims.");let ne=A.reduce((be,ve)=>be*ve,1);re=tt(B);let De=h?.outputPreferredLocations[i[L]];if(re==="string"){if(De==="gpu-buffer"||De==="ml-tensor")throw new Error("String tensor is not supported on GPU.");let be=[];for(let ve=0;ve<ne;ve++){let He=s.getValue(Q+ve*u,"*"),Pt=s.getValue(Q+(ve+1)*u,"*"),Ee=ve===ne-1?void 0:Pt-He;be.push(s.UTF8ToString(He,Ee))}G.push([re,A,be,"cpu"])}else if(De==="gpu-buffer"&&ne>0){let be=s.jsepGetBuffer;if(!be)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let ve=be(Q),He=$t(B,ne);if(He===void 0||!Rn(re))throw new Error(`Unsupported data type: ${re}`);Y=!0,G.push([re,A,{gpuBuffer:ve,download:s.jsepCreateDownloader(ve,He,re),dispose:()=>{s._OrtReleaseTensor(ee)!==0&&ce("Can't release tensor.")}},"gpu-buffer"])}else if(De==="ml-tensor"&&ne>0){let be=s.webnnEnsureTensor,ve=s.webnnIsInt64Supported;if(!be||!ve)throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');if($t(B,ne)===void 0||!Mn(re))throw new Error(`Unsupported data type: ${re}`);if(re==="int64"&&!ve(e))throw new Error('preferredLocation "ml-tensor" for int64 output is not supported by current WebNN Context.');let He=await be(e,Q,B,A,!1);Y=!0,G.push([re,A,{mlTensor:He,download:s.webnnCreateMLTensorDownloader(Q,re),dispose:()=>{s.webnnReleaseTensorId(Q),s._OrtReleaseTensor(ee)}},"ml-tensor"])}else{let be=On(re),ve=new be(ne);new Uint8Array(ve.buffer,ve.byteOffset,ve.byteLength).set(s.HEAPU8.subarray(Q,Q+ve.byteLength)),G.push([re,A,ve,"cpu"])}}finally{s.stackRestore(oe),re==="string"&&Q&&s._free(Q),Y||s._OrtReleaseTensor(ee),s.webnnOnRunEnd?.(d)}}return h&&!y&&(s._OrtClearBoundOutputs(h.handle)!==0&&ce("Can't clear bound outputs."),dt.set(e,[d,f,c,h,y,!1])),G}finally{s.stackRestore(E),T.forEach(X=>s._OrtReleaseTensor(X)),S.forEach(X=>s._OrtReleaseTensor(X)),k.forEach(X=>s._free(X)),$!==0&&s._OrtReleaseRunOptions($),_.forEach(X=>s._free(X))}},Jn=e=>{let t=ge(),r=dt.get(e);if(!r)throw new Error("invalid session id");let i=r[0],n=t._OrtEndProfiling(i);n===0&&ce("Can't get an profile file name."),t._OrtFree(n)},ea=e=>{let t=[];for(let r of e){let i=r[2];!Array.isArray(i)&&"buffer"in i&&t.push(i.buffer)}return t}}),pt,Me,At,Qt,Yt,zr,un,Ar,_t,bt,Xl,xf,Tf,Sf,kf,If,Ef,Cf,zf=P(()=>{"use strict";Ve(),vf(),St(),Cn(),pt=()=>!!me.wasm.proxy&&typeof document<"u",At=!1,Qt=!1,Yt=!1,Ar=new Map,_t=(e,t)=>{let r=Ar.get(e);r?r.push(t):Ar.set(e,[t])},bt=()=>{if(At||!Qt||Yt||!Me)throw new Error("worker not ready")},Xl=e=>{switch(e.data.type){case"init-wasm":At=!1,e.data.err?(Yt=!0,un[1](e.data.err)):(Qt=!0,un[0]()),zr&&(URL.revokeObjectURL(zr),zr=void 0);break;case"init-ep":case"copy-from":case"create":case"release":case"run":case"end-profiling":{let t=Ar.get(e.data.type);e.data.err?t.shift()[1](e.data.err):t.shift()[0](e.data.out);break}default:}},xf=async()=>{if(!Qt){if(At)throw new Error("multiple calls to 'initWasm()' detected.");if(Yt)throw new Error("previous call to 'initWasm()' failed.");if(At=!0,pt())return new Promise((e,t)=>{Me?.terminate(),wd().then(([r,i])=>{try{Me=i,Me.onerror=a=>t(a),Me.onmessage=Xl,un=[e,t];let n={type:"init-wasm",in:me};!n.in.wasm.wasmPaths&&(r||dn)&&(n.in.wasm.wasmPaths={wasm:new URL("ort-wasm-simd-threaded.jsep.wasm",import.meta.url).href}),Me.postMessage(n),zr=r}catch(n){t(n)}},t)});try{await zn(me.wasm),await Kn(me),Qt=!0}catch(e){throw Yt=!0,e}finally{At=!1}}},Tf=async e=>{if(pt())return bt(),new Promise((t,r)=>{_t("init-ep",[t,r]);let i={type:"init-ep",in:{epName:e,env:me}};Me.postMessage(i)});await Xn(me,e)},Sf=async e=>pt()?(bt(),new Promise((t,r)=>{_t("copy-from",[t,r]);let i={type:"copy-from",in:{buffer:e}};Me.postMessage(i,[e.buffer])})):Wr(e),kf=async(e,t)=>{if(pt()){if(t?.preferredOutputLocation)throw new Error('session option "preferredOutputLocation" is not supported for proxy.');return bt(),new Promise((r,i)=>{_t("create",[r,i]);let n={type:"create",in:{model:e,options:{...t}}},a=[];e instanceof Uint8Array&&a.push(e.buffer),Me.postMessage(n,a)})}else return Zn(e,t)},If=async e=>{if(pt())return bt(),new Promise((t,r)=>{_t("release",[t,r]);let i={type:"release",in:e};Me.postMessage(i)});Qn(e)},Ef=async(e,t,r,i,n,a)=>{if(pt()){if(r.some(s=>s[3]!=="cpu"))throw new Error("input tensor on GPU is not supported for proxy.");if(n.some(s=>s))throw new Error("pre-allocated output tensor is not supported for proxy.");return bt(),new Promise((s,u)=>{_t("run",[s,u]);let l=r,d={type:"run",in:{sessionId:e,inputIndices:t,inputs:l,outputIndices:i,options:a}};Me.postMessage(d,ea(l))})}else return Yn(e,t,r,i,n,a)},Cf=async e=>{if(pt())return bt(),new Promise((t,r)=>{_t("end-profiling",[t,r]);let i={type:"end-profiling",in:e};Me.postMessage(i)});Jn(e)}}),ln,Zl,Af,Ng=P(()=>{"use strict";Ve(),zf(),J(),En(),Td(),ln=(e,t)=>{switch(e.location){case"cpu":return[e.type,e.dims,e.data,"cpu"];case"gpu-buffer":return[e.type,e.dims,{gpuBuffer:e.gpuBuffer},"gpu-buffer"];case"ml-tensor":return[e.type,e.dims,{mlTensor:e.mlTensor},"ml-tensor"];default:throw new Error(`invalid data location: ${e.location} for ${t()}`)}},Zl=e=>{switch(e[3]){case"cpu":return new Ne(e[0],e[2],e[1]);case"gpu-buffer":{let t=e[0];if(!Rn(t))throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);let{gpuBuffer:r,download:i,dispose:n}=e[2];return Ne.fromGpuBuffer(r,{dataType:t,dims:e[1],download:i,dispose:n})}case"ml-tensor":{let t=e[0];if(!Mn(t))throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);let{mlTensor:r,download:i,dispose:n}=e[2];return Ne.fromMLTensor(r,{dataType:t,dims:e[1],download:i,dispose:n})}default:throw new Error(`invalid data location: ${e[3]}`)}},Af=class{async fetchModelAndCopyToWasmMemory(e){return Sf(await Bn(e))}async loadModel(e,t){Qe();let r;typeof e=="string"?r=await this.fetchModelAndCopyToWasmMemory(e):r=e,[this.sessionId,this.inputNames,this.outputNames,this.inputMetadata,this.outputMetadata]=await kf(r,t),je()}async dispose(){return If(this.sessionId)}async run(e,t,r){Qe();let i=[],n=[];Object.entries(e).forEach(c=>{let h=c[0],y=c[1],g=this.inputNames.indexOf(h);if(g===-1)throw new Error(`invalid input '${h}'`);i.push(y),n.push(g)});let a=[],s=[];Object.entries(t).forEach(c=>{let h=c[0],y=c[1],g=this.outputNames.indexOf(h);if(g===-1)throw new Error(`invalid output '${h}'`);a.push(y),s.push(g)});let u=i.map((c,h)=>ln(c,()=>`input "${this.inputNames[n[h]]}"`)),l=a.map((c,h)=>c?ln(c,()=>`output "${this.outputNames[s[h]]}"`):null),d=await Ef(this.sessionId,n,u,s,l,r),f={};for(let c=0;c<d.length;c++)f[this.outputNames[s[c]]]=a[c]??Zl(d[c]);return je(),f}startProfiling(){}endProfiling(){Cf(this.sessionId)}}}),Of={};Dt(Of,{OnnxruntimeWebAssemblyBackend:()=>Sn,initializeFlags:()=>Tn,wasmBackend:()=>Rf});var Tn,Sn,Rf,Dg=P(()=>{"use strict";Ve(),zf(),Ng(),Tn=()=>{(typeof me.wasm.initTimeout!="number"||me.wasm.initTimeout<0)&&(me.wasm.initTimeout=0);let e=me.wasm.simd;if(typeof e!="boolean"&&e!==void 0&&e!=="fixed"&&e!=="relaxed"&&(console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`),me.wasm.simd=!1),typeof me.wasm.proxy!="boolean"&&(me.wasm.proxy=!1),typeof me.wasm.trace!="boolean"&&(me.wasm.trace=!1),typeof me.wasm.numThreads!="number"||!Number.isInteger(me.wasm.numThreads)||me.wasm.numThreads<=0)if(typeof self<"u"&&!self.crossOriginIsolated)me.wasm.numThreads=1;else{let t=typeof navigator>"u"?vm("node:os").cpus().length:navigator.hardwareConcurrency;me.wasm.numThreads=Math.min(4,Math.ceil((t||1)/2))}},Sn=class{async init(e){Tn(),await xf(),await Tf(e)}async createInferenceSessionHandler(e,t){let r=new Af;return await r.loadModel(e,t),r}},Rf=new Sn});Ve();Ve();Ve();var Pg="1.22.0-dev.20250409-89f8206ba4";{let e=(Dg(),nr(Of)).wasmBackend;Rt("webgpu",e,5),Rt("webnn",e,5),Rt("cpu",e,10),Rt("wasm",e,10)}Object.defineProperty(me.versions,"web",{value:Pg,enumerable:!0});function Mf(e,t){let r=Array.from(e),i=[];return r.forEach((n,a)=>{let s=n.toLowerCase(),u=t.get(n)??t.get(s);if(u!==void 0){i.push({id:u,charIndex:a});return}let l=Array.from(n.normalize("NFD"));if(l.length>1&&l.every(d=>t.has(d)))for(let d of l)i.push({id:t.get(d),charIndex:a})}),i}function Bf(e,t,r){let i=new Float32Array(t*r);for(let n=0;n<t;n++){let a=n*r,s=-1/0;for(let d=0;d<r;d++)s=Math.max(s,e[a+d]);let u=0;for(let d=0;d<r;d++)u+=Math.exp(e[a+d]-s);let l=s+Math.log(u);for(let d=0;d<r;d++)i[a+d]=e[a+d]-l}return i}function Nf(e,t,r,i,n){let a=i.length;if(a===0||t<a)return null;let s=a+1,u=new Float64Array((t+1)*s).fill(-1/0),l=new Uint8Array(t*s);u[0]=0;let d=(x,$)=>e[x*r+$];for(let x=0;x<t;x++){let $=d(x,n),_=x*s,T=(x+1)*s,S=Math.max(0,a-(t-x-1));for(let k=S;k<=Math.min(a,x+1);k++){let E=u[_+k]+$,C=0;if(k>0){let O=d(x,i[k-1].id),N=u[_+k]+O;N>E&&(E=N,C=1);let F=k>1&&i[k-2].id===i[k-1].id,X=u[_+k-1]+O;X>E&&!(F&&l[(x-1)*s+k-1]!==0&&x>0)&&(E=X,C=2)}u[T+k]=E,l[_+k]=C}}if(!Number.isFinite(u[t*s+a]))return null;let f=new Int32Array(a).fill(-1),c=new Int32Array(a).fill(-1),h=new Float64Array(a),y=a;for(let x=t-1;x>=0;x--){let $=l[x*s+y];if($!==0&&y>0){let _=y-1;c[_]<0&&(c[_]=x),f[_]=x,h[_]=Math.max(h[_],Math.exp(d(x,i[_].id)))}$===2&&y--}if(y!==0)return null;let g=[];for(let x=0;x<a;x++){let $=i[x].charIndex,_={charIndex:$,startFrame:f[x],endFrame:c[x]+1,score:h[x]},T=g[g.length-1];T&&T.charIndex===$?(T.endFrame=_.endFrame,T.score=Math.min(T.score,_.score)):g.push(_)}let w=g.reduce((x,$)=>x+$.score,0)/g.length;return{spans:g,score:w}}function Df(e,t,r,i=.02){if(t.length===0)return null;let n=new Array(e).fill(null);for(let u of t)n[u.charIndex]=r+u.startFrame*i;let s=r+t[t.length-1].endFrame*i;for(let u=e-1;u>=0;u--){let l=n[u];l===null?n[u]=s:s=l}return n.map(u=>Math.round(u*1e3)/1e3)}var Pf={ko:{language:"ko",label:"\uD55C\uAD6D\uC5B4",repo:"XDcobra/wav2vec2-large-xlsr-53-korean-ONNX",revision:"a6162331bac7e12c609ffe34c0a641b3efa6df62",file:"onnx/model_int8.onnx",vocab:"vocab.json",blankToken:"[PAD]",sizeMb:356,gpuFile:"onnx/model_fp16.onnx",gpuSizeMb:634,license:"Apache-2.0",source:"kresnik/wav2vec2-large-xlsr-korean"},ja:{language:"ja",label:"\uC77C\uBCF8\uC5B4",repo:"diarizeapp/wav2vec2-aligner-ja",revision:"8e3d8307813e9ff0a36dfa42d65f187d138a23ba",file:"wav2vec2_aligner_int8.onnx",vocab:"vocab.json",blankToken:"<unk>",sizeMb:132,license:"Apache-2.0",source:"reazon-research/japanese-wav2vec2-base-rs35kh"}},ta=(e,t)=>`https://huggingface.co/${e.repo}/resolve/${e.revision}/${t}`;var Uf=1.5,Ug=.5,Wg=20,qg=.3,Fg=240;async function Lf(e,t,r,i,n,a,s){let u=e.map(()=>null),l=[],d="";for(let g of e){d&&(d+=" ");let w=Array.from(d).length;d+=g.text,l.push([w,Array.from(d).length])}let f=Mf(d,i);if(f.length===0||r-t<.2)return u;let c=await a(t,r);if(!c)return u;let h=Nf(c.logProbs,c.frames,c.vocabSize,f,n);if(!h)return u;let y=Df(Array.from(d).length,h.spans,c.startSec,c.frameSec);return y?e.map((g,w)=>{let[x,$]=l[w],_=h.spans.filter(T=>T.charIndex>=x&&T.charIndex<$);return _.length===0?null:{lineIdx:g.lineIdx,charTimes:y.slice(x,$),endSec:c.startSec+_[_.length-1].endFrame*c.frameSec,score:_.reduce((T,S)=>T+S.score,0)/_.length,pass:s,from:t,to:r,together:e.length}}):u}function jg(e,t,r){let i=e[t],n=r;for(let s=t+1;s<e.length;s++)if(e[s].start>i.start){n=e[s].start;break}let a=Math.max(0,i.start-Uf);return[a,Math.min(r,n+Ug,a+Wg)]}function Vg(e){let t=e.map(()=>!1),r=-1/0;return e.forEach((i,n)=>{i&&i.score>=qg&&i.charTimes[0]>r+.05&&(t[n]=!0,r=i.charTimes[0])}),t}function Hg(e,t,r){if(t&&Math.abs(t.charTimes[0]-e.start)<=Uf)return[t.charTimes[0],t.endSec];let i=e.start+.25*Array.from(e.text.replace(/\s/g,"")).length;return[e.start,Math.max(e.start,Math.min(i,r))]}async function Wf(e,t,r,i,n,a){let s=[];for(let c=0;c<e.length;c++){let[h,y]=jg(e,c,t),[g]=await Lf([e[c]],h,y,r,i,n,1);s.push(g),a?.((c+1)/e.length*.6)}let u=e.some(c=>c.sure!==void 0),l=u?e.map(c=>!!c.sure):Vg(s),d=e.map((c,h)=>{let y=s[h];return u?Hg(c,y,e[h+1]?.start??t):y?[y.charTimes[0],y.endSec]:[c.start,c.start]}),f=[];for(let c=0;c<e.length;c++){if(l[c])continue;let h=c;for(;c+1<e.length&&!l[c+1];)c++;f.push([h,c])}for(let[c,[h,y]]of f.entries()){let g=h>0?d[h-1][1]:0,w=y+1<e.length?d[y+1][0]:t;w-g<=Fg&&w-g>.3*(y-h+1)&&(await Lf(e.slice(h,y+1),g,w,r,i,n,2)).forEach(($,_)=>{let T=s[h+_];$&&(!T||$.score>T.score)&&(s[h+_]=$)}),a?.(.6+(c+1)/f.length*.4)}return a?.(1),s}var Gg={glitch:[0,1],shake:[0,1],size:[.5,2],width:[.3,1.6],height:[.5,2],lock:[0,1],flash:[0,1],orient:[0,2],motion:[0,99]},C0=Object.keys(Gg);function qf(e){let t=e.length;if(t===0)return new Float32Array(0);let r=0;for(let s=0;s<t;s++)r+=e[s];r/=t;let i=0;for(let s=0;s<t;s++)i+=(e[s]-r)**2;let n=1/Math.sqrt(i/t+1e-7),a=new Float32Array(t);for(let s=0;s<t;s++)a[s]=(e[s]-r)*n;return a}var Kg="1.22.0-dev.20250409-89f8206ba4",Xg="kinetic-typo-align";async function Zg(e,t){let r=typeof caches<"u"?await caches.open(Xg).catch(()=>null):null,i=await r?.match(e);if(i)return t?.(1),i.arrayBuffer();let n=await fetch(e,{referrerPolicy:"no-referrer"});if(!n.ok||!n.body)throw new Error(`\uBAA8\uB378 \uD30C\uC77C\uC744 \uB0B4\uB824\uBC1B\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (${n.status})`);let a=Number(n.headers.get("content-length"))||0,s=n.body.getReader(),u=[],l=0;for(;;){let{done:c,value:h}=await s.read();if(c)break;u.push(h),l+=h.length,a&&t?.(Math.min(1,l/a))}let d=new Uint8Array(l),f=0;for(let c of u)d.set(c,f),f+=c.length;return await r?.put(e,new Response(d,{headers:{"content-type":"application/octet-stream"}})).catch(()=>{}),t?.(1),d.buffer}async function Qg(e,t,r){let i=await(await fetch(ta(e,e.vocab),{referrerPolicy:"no-referrer"})).json(),n=new Map(Object.entries(i)),a=n.get(e.blankToken);if(a===void 0)throw new Error(`\uC815\uB82C \uBAA8\uB378 \uC5B4\uD718\uC5D0 ${e.blankToken}\uC774 \uC5C6\uC2B5\uB2C8\uB2E4`);me.wasm.wasmPaths=`https://cdn.jsdelivr.net/npm/onnxruntime-web@${Kg}/dist/`;let s=async(u,l)=>{let d=await Zg(ta(e,u),f=>r({type:"load-progress",progress:f}));return qr.create(new Uint8Array(d),{executionProviders:[l]})};if(t==="fp16"&&e.gpuFile)try{return{session:await s(e.gpuFile,"webgpu"),vocab:n,blank:a}}catch(u){console.warn("Alignment on WebGPU failed, using the CPU model:",u),r({type:"fallback",reason:u instanceof Error?u.message:String(u)})}return{session:await s(e.file,"wasm"),vocab:n,blank:a}}var Yg=15;async function Ff(e,t){t({type:"status",status:"loading-model"});let{session:r,vocab:i,blank:n}=await Qg(Pf[e.language],e.precision,t);t({type:"status",status:"aligning"});let a=r.inputNames[0],s=r.outputNames[0],u=async(l,d)=>{let f=Math.max(0,Math.floor(l*16e3)),c=Math.min(e.audio.length,Math.ceil(d*16e3));if(c-f<16e3*.2)return null;let h=Yg*16e3,y=[],g=0,w=0;for(let _=f;_<c;_+=h){let T=c-(_+h)<16e3*2?c:_+h,S=qf(e.audio.subarray(_,T)),k=(await r.run({[a]:new Ne("float32",S,[1,S.length])}))[s],[,E,C]=k.dims;if(y.push(Bf(k.data,E,C)),k.dispose?.(),g+=E,w=C,T===c)break}let x=new Float32Array(g*w),$=0;for(let _ of y)x.set(_,$),$+=_.length;return{logProbs:x,frames:g,vocabSize:w,startSec:f/16e3,frameSec:(c-f)/16e3/g}};try{let l=await Wf(e.lines,e.duration,i,n,u,d=>t({type:"align-progress",progress:d}));t({type:"aligned",lines:l})}finally{await r.release()}}var jf=e=>self.postMessage(e);self.onmessage=async e=>{if(e.data.type==="align")try{await Ff(e.data,jf)}catch(t){jf({type:"error",message:t instanceof Error?t.message:String(t)})}};
/*! Bundled license information:

onnxruntime-web/dist/ort.bundle.min.mjs:
  (*!
   * ONNX Runtime Web v1.22.0-dev.20250409-89f8206ba4
   * Copyright (c) Microsoft Corporation. All rights reserved.
   * Licensed under the MIT License.
   *)

onnxruntime-web/dist/ort.bundle.min.mjs:
  (**
   * @license
   * Copyright 2021 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
  (**
   * @license
   * Copyright 2020 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
  (**
   * @license
   * Copyright 2019 Google LLC. All Rights Reserved.
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   * http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   * =============================================================================
   *)
*/
