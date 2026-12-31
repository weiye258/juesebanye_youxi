var Sn="170";var dp=2;var hu=0,uu=1,Ji=2;var Br=100,jg=101,Xg=102;var qg=200,Yg=201,Zg=202,$g=203,Dc=204,Fc=205,Kg=206,Jg=207,Qg=208,e_=209,t_=210,i_=211,n_=212,r_=213,s_=214,a_=0,o_=1,l_=2,c_=3,h_=4,u_=5,d_=6,m_=7;var mp=4;var Xd="attached",p_="detached",pp=300,bs=301,Ss=302,Bc=303,Vc=304,Sl=306,Wn=1e3,Vr=1001,ga=1002,Ci=1003,du=1004;var fs=1005;var Fi=1006,ua=1007;var Hn=1008;var cr=1009,fp=1010,gp=1011,_a=1012,mu=1013,zr=1014,pn=1015,Ua=1016,pu=1017,fu=1018,ws=1020,_p=35902,vp=1021,yp=1022,fn=1023,xp=1024,Mp=1025,va=1026,Ts=1027,gu=1028,_u=1029,bp=1030,vu=1031;var yu=1033,ko=33776,Uo=33777,Oo=33778,Do=33779,zc=35840,Hc=35841,Gc=35842,Wc=35843,jc=36196,Xc=37492,qc=37496,Yc=37808,Zc=37809,$c=37810,Kc=37811,Jc=37812,Qc=37813,eh=37814,th=37815,ih=37816,nh=37817,rh=37818,sh=37819,ah=37820,oh=37821,Fo=36492,lh=36494,ch=36495,Sp=36283,hh=36284,uh=36285,dh=36286;var xu=2201;var Es=2300,As=2301,ec=2302,gs=2400,_s=2401,Bo=2402,f_=2500,g_=2501,wp=0,wl=1,Oa=2;var Tp=0;var ps="",Xt="srgb",xi="srgb-linear",Tl="linear",Lt="srgb";var es=7680;var __=512,v_=513,y_=514,x_=515,M_=516,b_=517,S_=518,w_=519,mh=35044,Ep=35048;var qd="300 es",Rs=2e3,Vo=2001,jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let i=this._listeners[e];if(i!==void 0){let n=i.indexOf(t);n!==-1&&i.splice(n,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let i=t.slice(0);for(let n=0,s=i.length;n<s;n++)i[n].call(this,e);e.target=null}}},_i=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Yd=1234567,ys=Math.PI/180,Cs=180/Math.PI;function Xi(){let r=4294967295*Math.random()|0,e=4294967295*Math.random()|0,t=4294967295*Math.random()|0,i=4294967295*Math.random()|0;return(_i[255&r]+_i[r>>8&255]+_i[r>>16&255]+_i[r>>24&255]+"-"+_i[255&e]+_i[e>>8&255]+"-"+_i[e>>16&15|64]+_i[e>>24&255]+"-"+_i[63&t|128]+_i[t>>8&255]+"-"+_i[t>>16&255]+_i[t>>24&255]+_i[255&i]+_i[i>>8&255]+_i[i>>16&255]+_i[i>>24&255]).toLowerCase()}function ei(r,e,t){return Math.max(e,Math.min(t,r))}function ph(r,e){return(r%e+e)%e}function da(r,e,t){return(1-t)*r+t*e}function mn(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Rt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(4294967295*r);case Uint16Array:return Math.round(65535*r);case Uint8Array:return Math.round(255*r);case Int32Array:return Math.round(2147483647*r);case Int16Array:return Math.round(32767*r);case Int8Array:return Math.round(127*r);default:throw new Error("Invalid component type.")}}var We={DEG2RAD:ys,RAD2DEG:Cs,generateUUID:Xi,clamp:ei,euclideanModulo:ph,mapLinear:function(r,e,t,i,n){return i+(r-e)*(n-i)/(t-e)},inverseLerp:function(r,e,t){return r!==e?(t-r)/(e-r):0},lerp:da,damp:function(r,e,t,i){return da(r,e,1-Math.exp(-t*i))},pingpong:function(r,e=1){return e-Math.abs(ph(r,2*e)-e)},smoothstep:function(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e))*r*(3-2*r)},smootherstep:function(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e))*r*r*(r*(6*r-15)+10)},randInt:function(r,e){return r+Math.floor(Math.random()*(e-r+1))},randFloat:function(r,e){return r+Math.random()*(e-r)},randFloatSpread:function(r){return r*(.5-Math.random())},seededRandom:function(r){r!==void 0&&(Yd=r);let e=Yd+=1831565813;return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296},degToRad:function(r){return r*ys},radToDeg:function(r){return r*Cs},isPowerOfTwo:function(r){return!(r&r-1)&&r!==0},ceilPowerOfTwo:function(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))},floorPowerOfTwo:function(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))},setQuaternionFromProperEuler:function(r,e,t,i,n){let s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+i)/2),h=a((e+i)/2),u=s((e-i)/2),d=a((e-i)/2),m=s((i-e)/2),f=a((i-e)/2);switch(n){case"XYX":r.set(o*h,l*u,l*d,o*c);break;case"YZY":r.set(l*d,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*d,o*h,o*c);break;case"XZX":r.set(o*h,l*f,l*m,o*c);break;case"YXY":r.set(l*m,o*h,l*f,o*c);break;case"ZYZ":r.set(l*f,l*m,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}},normalize:Rt,denormalize:mn},pe=class r{constructor(e=0,t=0){r.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,n=e.elements;return this.x=n[0]*t+n[3]*i+n[6],this.y=n[1]*t+n[4]*i+n[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ei(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),n=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*i-a*n+e.x,this.y=s*n+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ge=class r{constructor(e,t,i,n,s,a,o,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,n,s,a,o,l,c)}set(e,t,i,n,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=n,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],m=i[5],f=i[8],v=n[0],g=n[3],y=n[6],x=n[1],b=n[4],S=n[7],P=n[2],C=n[5],O=n[8];return s[0]=a*v+o*x+l*P,s[3]=a*g+o*b+l*C,s[6]=a*y+o*S+l*O,s[1]=c*v+h*x+u*P,s[4]=c*g+h*b+u*C,s[7]=c*y+h*S+u*O,s[2]=d*v+m*x+f*P,s[5]=d*g+m*b+f*C,s[8]=d*y+m*S+f*O,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*s*h+i*o*l+n*s*c-n*a*l}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*s,m=c*s-a*l,f=t*u+i*d+n*m;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/f;return e[0]=u*v,e[1]=(n*c-h*i)*v,e[2]=(o*i-n*a)*v,e[3]=d*v,e[4]=(h*t-n*l)*v,e[5]=(n*s-o*t)*v,e[6]=m*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*s)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,n,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-n*c,n*l,-n*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(tc.makeScale(e,t)),this}rotate(e){return this.premultiply(tc.makeRotation(-e)),this}translate(e,t){return this.premultiply(tc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<9;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},tc=new Ge;function Ap(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function ya(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function T_(){let r=ya("canvas");return r.style.display="block",r}var Zd={};function ha(r){r in Zd||(Zd[r]=!0,console.warn(r))}var pt={enabled:!0,workingColorSpace:xi,spaces:{},convert:function(r,e,t){return this.enabled!==!1&&e!==t&&e&&t&&(this.spaces[e].transfer===Lt&&(r.r=Gn(r.r),r.g=Gn(r.g),r.b=Gn(r.b)),this.spaces[e].primaries!==this.spaces[t].primaries&&(r.applyMatrix3(this.spaces[e].toXYZ),r.applyMatrix3(this.spaces[t].fromXYZ)),this.spaces[t].transfer===Lt&&(r.r=xs(r.r),r.g=xs(r.g),r.b=xs(r.b))),r},fromWorkingColorSpace:function(r,e){return this.convert(r,this.workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===ps?Tl:this.spaces[r].transfer},getLuminanceCoefficients:function(r,e=this.workingColorSpace){return r.fromArray(this.spaces[e].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,e,t){return r.copy(this.spaces[e].toXYZ).multiply(this.spaces[t].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}};function Gn(r){return r<.04045?.0773993808*r:Math.pow(.9478672986*r+.0521327014,2.4)}function xs(r){return r<.0031308?12.92*r:1.055*Math.pow(r,.41666)-.055}var $d=[.64,.33,.3,.6,.15,.06],Kd=[.2126,.7152,.0722],Jd=[.3127,.329],Qd=new Ge().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),em=new Ge().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),ts;pt.define({[xi]:{primaries:$d,whitePoint:Jd,transfer:Tl,toXYZ:Qd,fromXYZ:em,luminanceCoefficients:Kd,workingColorSpaceConfig:{unpackColorSpace:Xt},outputColorSpaceConfig:{drawingBufferColorSpace:Xt}},[Xt]:{primaries:$d,whitePoint:Jd,transfer:Lt,toXYZ:Qd,fromXYZ:em,luminanceCoefficients:Kd,outputColorSpaceConfig:{drawingBufferColorSpace:Xt}}});var fh=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ts===void 0&&(ts=ya("canvas")),ts.width=e.width,ts.height=e.height;let i=ts.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=ts}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ya("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let n=i.getImageData(0,0,e.width,e.height),s=n.data;for(let a=0;a<s.length;a++)s[a]=255*Gn(s[a]/255);return i.putImageData(n,0,0),t}if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(255*Gn(t[i]/255)):t[i]=Gn(t[i]);return{data:t,width:e.width,height:e.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},E_=0,zo=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:E_++}),this.uuid=Xi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?s.push(ic(n[a].image)):s.push(ic(n[a]))}else s=ic(n);i.url=s}return t||(e.images[this.uuid]=i),i}};function ic(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?fh.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var A_=0,li=class r extends jn{constructor(e=r.DEFAULT_IMAGE,t=r.DEFAULT_MAPPING,i=1001,n=1001,s=1006,a=1008,o=1023,l=1009,c=r.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:A_++}),this.uuid=Xi(),this.name="",this.source=new zo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new pe(0,0),this.repeat=new pe(1,1),this.center=new pe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==pp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Wn:e.x=e.x-Math.floor(e.x);break;case Vr:e.x=e.x<0?0:1;break;case ga:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Wn:e.y=e.y-Math.floor(e.y);break;case Vr:e.y=e.y<0?0:1;break;case ga:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};li.DEFAULT_IMAGE=null,li.DEFAULT_MAPPING=pp,li.DEFAULT_ANISOTROPY=1;var Tt=class r{constructor(e=0,t=0,i=0,n=1){r.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=n}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,n){return this.x=e,this.y=t,this.z=i,this.w=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*n+a[12]*s,this.y=a[1]*t+a[5]*i+a[9]*n+a[13]*s,this.z=a[2]*t+a[6]*i+a[10]*n+a[14]*s,this.w=a[3]*t+a[7]*i+a[11]*n+a[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,n,s,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],m=l[5],f=l[9],v=l[2],g=l[6],y=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(f-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(f+g)<.1&&Math.abs(c+m+y-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,S=(m+1)/2,P=(y+1)/2,C=(h+d)/4,O=(u+v)/4,F=(f+g)/4;return b>S&&b>P?b<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(b),n=C/i,s=O/i):S>P?S<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(S),i=C/n,s=F/n):P<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(P),i=O/s,n=F/s),this.set(i,n,s,t),this}let x=Math.sqrt((g-f)*(g-f)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(g-f)/x,this.y=(u-v)/x,this.z=(d-h)/x,this.w=Math.acos((c+m+y-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},gh=class extends jn{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t);let n={width:e,height:t,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Fi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);let s=new li(n,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=e,this.textures[n].image.height=t,this.textures[n].image.depth=i;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let i=0,n=e.textures.length;i<n;i++)this.textures[i]=e.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new zo(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xn=class extends gh{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ho=class extends li{constructor(e=null,t=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Ci,this.minFilter=Ci,this.wrapR=Vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var _h=class extends li{constructor(e=null,t=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Ci,this.minFilter=Ci,this.wrapR=Vr,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Me=class{constructor(e=0,t=0,i=0,n=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=n}static slerpFlat(e,t,i,n,s,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=s[a+0],m=s[a+1],f=s[a+2],v=s[a+3];if(o===0)return e[t+0]=l,e[t+1]=c,e[t+2]=h,void(e[t+3]=u);if(o===1)return e[t+0]=d,e[t+1]=m,e[t+2]=f,void(e[t+3]=v);if(u!==v||l!==d||c!==m||h!==f){let g=1-o,y=l*d+c*m+h*f+u*v,x=y>=0?1:-1,b=1-y*y;if(b>Number.EPSILON){let P=Math.sqrt(b),C=Math.atan2(P,y*x);g=Math.sin(g*C)/P,o=Math.sin(o*C)/P}let S=o*x;if(l=l*g+d*S,c=c*g+m*S,h=h*g+f*S,u=u*g+v*S,g===1-o){let P=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=P,c*=P,h*=P,u*=P}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,n,s,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=s[a],d=s[a+1],m=s[a+2],f=s[a+3];return e[t]=o*f+h*u+l*m-c*d,e[t+1]=l*f+h*d+c*u-o*m,e[t+2]=c*f+h*m+o*d-l*u,e[t+3]=h*f-o*u-l*d-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,n){return this._x=e,this._y=t,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,n=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(s/2),d=l(i/2),m=l(n/2),f=l(s/2);switch(a){case"XYZ":this._x=d*h*u+c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u-d*m*f;break;case"YXZ":this._x=d*h*u+c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u+d*m*f;break;case"ZXY":this._x=d*h*u-c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u-d*m*f;break;case"ZYX":this._x=d*h*u-c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u+d*m*f;break;case"YZX":this._x=d*h*u+c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u-d*m*f;break;case"XZY":this._x=d*h*u-c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u+d*m*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,n=Math.sin(i);return this._x=e.x*n,this._y=e.y*n,this._z=e.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],n=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+o+u;if(d>0){let m=.5/Math.sqrt(d+1);this._w=.25/m,this._x=(h-l)*m,this._y=(s-c)*m,this._z=(a-n)*m}else if(i>o&&i>u){let m=2*Math.sqrt(1+i-o-u);this._w=(h-l)/m,this._x=.25*m,this._y=(n+a)/m,this._z=(s+c)/m}else if(o>u){let m=2*Math.sqrt(1+o-i-u);this._w=(s-c)/m,this._x=(n+a)/m,this._y=.25*m,this._z=(l+h)/m}else{let m=2*Math.sqrt(1+u-i-o);this._w=(a-n)/m,this._x=(s+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ei(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let n=Math.min(1,t/i);return this.slerp(e,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,n=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+n*c-s*l,this._y=n*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,n=this._y,s=this._z,a=this._w,o=a*e._w+i*e._x+n*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=n,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let m=1-t;return this._w=m*a+t*this._w,this._x=m*i+t*this._x,this._y=m*n+t*this._y,this._z=m*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-t)*h)/c,d=Math.sin(t*h)/c;return this._w=a*u+this._w*d,this._x=i*u+this._x*d,this._y=n*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(e),n*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},T=class r{constructor(e=0,t=0,i=0){r.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(tm.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(tm.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,n=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*n,this.y=s[1]*t+s[4]*i+s[7]*n,this.z=s[2]*t+s[5]*i+s[8]*n,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,s=e.elements,a=1/(s[3]*t+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*n+s[12])*a,this.y=(s[1]*t+s[5]*i+s[9]*n+s[13])*a,this.z=(s[2]*t+s[6]*i+s[10]*n+s[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,n=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*n-o*i),h=2*(o*t-s*n),u=2*(s*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-s*u,this.z=n+l*u+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,n=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*n,this.y=s[1]*t+s[5]*i+s[9]*n,this.z=s[2]*t+s[6]*i+s[10]*n,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,n=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=n*l-s*o,this.y=s*a-i*l,this.z=i*o-n*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return nc.copy(this).projectOnVector(e),this.sub(nc)}reflect(e){return this.sub(nc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ei(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,n=this.z-e.z;return t*t+i*i+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let n=Math.sin(t)*e;return this.x=n*Math.sin(i),this.y=Math.cos(t)*e,this.z=n*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),n=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=n,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,4*t)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,3*t)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=2*Math.random()-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},nc=new T,tm=new Me,ii=class{constructor(e=new T(1/0,1/0,1/0),t=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(hn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(hn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=hn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,hn):hn.fromBufferAttribute(s,a),hn.applyMatrix4(e.matrixWorld),this.expandByPoint(hn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),eo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),eo.copy(i.boundingBox)),eo.applyMatrix4(e.matrixWorld),this.union(eo)}let n=e.children;for(let s=0,a=n.length;s<a;s++)this.expandByObject(n[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,hn),hn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ea),to.subVectors(this.max,ea),is.subVectors(e.a,ea),ns.subVectors(e.b,ea),rs.subVectors(e.c,ea),Jn.subVectors(ns,is),Qn.subVectors(rs,ns),Ir.subVectors(is,rs);let t=[0,-Jn.z,Jn.y,0,-Qn.z,Qn.y,0,-Ir.z,Ir.y,Jn.z,0,-Jn.x,Qn.z,0,-Qn.x,Ir.z,0,-Ir.x,-Jn.y,Jn.x,0,-Qn.y,Qn.x,0,-Ir.y,Ir.x,0];return!!rc(t,is,ns,rs,to)&&(t=[1,0,0,0,1,0,0,0,1],!!rc(t,is,ns,rs,to)&&(io.crossVectors(Jn,Qn),t=[io.x,io.y,io.z],rc(t,is,ns,rs,to)))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,hn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=.5*this.getSize(hn).length()),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Un[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Un[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Un[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Un[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Un[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Un[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Un[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Un[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Un)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},Un=[new T,new T,new T,new T,new T,new T,new T,new T],hn=new T,eo=new ii,is=new T,ns=new T,rs=new T,Jn=new T,Qn=new T,Ir=new T,ea=new T,to=new T,io=new T,Nr=new T;function rc(r,e,t,i,n){for(let s=0,a=r.length-3;s<=a;s+=3){Nr.fromArray(r,s);let o=n.x*Math.abs(Nr.x)+n.y*Math.abs(Nr.y)+n.z*Math.abs(Nr.z),l=e.dot(Nr),c=t.dot(Nr),h=i.dot(Nr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var R_=new ii,ta=new T,sc=new T,Pi=class{constructor(e=new T,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):R_.setFromPoints(e).getCenter(i);let n=0;for(let s=0,a=e.length;s<a;s++)n=Math.max(n,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ta.subVectors(e,this.center);let t=ta.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),n=.5*(i-this.radius);this.center.addScaledVector(ta,n/i),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(sc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ta.copy(e.center).add(sc)),this.expandByPoint(ta.copy(e.center).sub(sc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},On=new T,ac=new T,no=new T,er=new T,oc=new T,ro=new T,lc=new T,Hr=class{constructor(e=new T,t=new T(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,On)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=On.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(On.copy(this.origin).addScaledVector(this.direction,t),On.distanceToSquared(e))}distanceSqToSegment(e,t,i,n){ac.copy(e).add(t).multiplyScalar(.5),no.copy(t).sub(e).normalize(),er.copy(this.origin).sub(ac);let s=.5*e.distanceTo(t),a=-this.direction.dot(no),o=er.dot(this.direction),l=-er.dot(no),c=er.lengthSq(),h=Math.abs(1-a*a),u,d,m,f;if(h>0)if(u=a*l-o,d=a*o-l,f=s*h,u>=0)if(d>=-f)if(d<=f){let v=1/h;u*=v,d*=v,m=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=s,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;else d=-s,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;else d<=-f?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-l),s),m=-u*u+d*(d+2*l)+c):d<=f?(u=0,d=Math.min(Math.max(-s,-l),s),m=d*(d+2*l)+c):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-l),s),m=-u*u+d*(d+2*l)+c);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(ac).addScaledVector(no,d),m}intersectSphere(e,t){On.subVectors(e.center,this.origin);let i=On.dot(this.direction),n=On.dot(On)-i*i,s=e.radius*e.radius;if(n>s)return null;let a=Math.sqrt(s-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0?!0:e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,n,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,n=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,n=(e.min.x-d.x)*c),h>=0?(s=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||s>n?null:((s>i||isNaN(i))&&(i=s),(a<n||isNaN(n))&&(n=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>n?null:((o>i||i!=i)&&(i=o),(l<n||n!=n)&&(n=l),n<0?null:this.at(i>=0?i:n,t)))}intersectsBox(e){return this.intersectBox(e,On)!==null}intersectTriangle(e,t,i,n,s){oc.subVectors(t,e),ro.subVectors(i,e),lc.crossVectors(oc,ro);let a,o=this.direction.dot(lc);if(o>0){if(n)return null;a=1}else{if(!(o<0))return null;a=-1,o=-o}er.subVectors(this.origin,e);let l=a*this.direction.dot(ro.crossVectors(er,ro));if(l<0)return null;let c=a*this.direction.dot(oc.cross(er));if(c<0||l+c>o)return null;let h=-a*er.dot(lc);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Pe=class r{constructor(e,t,i,n,s,a,o,l,c,h,u,d,m,f,v,g){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,n,s,a,o,l,c,h,u,d,m,f,v,g)}set(e,t,i,n,s,a,o,l,c,h,u,d,m,f,v,g){let y=this.elements;return y[0]=e,y[4]=t,y[8]=i,y[12]=n,y[1]=s,y[5]=a,y[9]=o,y[13]=l,y[2]=c,y[6]=h,y[10]=u,y[14]=d,y[3]=m,y[7]=f,y[11]=v,y[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,n=1/ss.setFromMatrixColumn(e,0).length(),s=1/ss.setFromMatrixColumn(e,1).length(),a=1/ss.setFromMatrixColumn(e,2).length();return t[0]=i[0]*n,t[1]=i[1]*n,t[2]=i[2]*n,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,n=e.y,s=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){let d=a*h,m=a*u,f=o*h,v=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=m+f*c,t[5]=d-v*c,t[9]=-o*l,t[2]=v-d*c,t[6]=f+m*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,m=l*u,f=c*h,v=c*u;t[0]=d+v*o,t[4]=f*o-m,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=m*o-f,t[6]=v+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,m=l*u,f=c*h,v=c*u;t[0]=d-v*o,t[4]=-a*u,t[8]=f+m*o,t[1]=m+f*o,t[5]=a*h,t[9]=v-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,m=a*u,f=o*h,v=o*u;t[0]=l*h,t[4]=f*c-m,t[8]=d*c+v,t[1]=l*u,t[5]=v*c+d,t[9]=m*c-f,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,m=a*c,f=o*l,v=o*c;t[0]=l*h,t[4]=v-d*u,t[8]=f*u+m,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=m*u+f,t[10]=d-v*u}else if(e.order==="XZY"){let d=a*l,m=a*c,f=o*l,v=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+v,t[5]=a*h,t[9]=m*u-f,t[2]=f*u-m,t[6]=o*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(C_,e,P_)}lookAt(e,t,i){let n=this.elements;return Oi.subVectors(e,t),Oi.lengthSq()===0&&(Oi.z=1),Oi.normalize(),tr.crossVectors(i,Oi),tr.lengthSq()===0&&(Math.abs(i.z)===1?Oi.x+=1e-4:Oi.z+=1e-4,Oi.normalize(),tr.crossVectors(i,Oi)),tr.normalize(),so.crossVectors(Oi,tr),n[0]=tr.x,n[4]=so.x,n[8]=Oi.x,n[1]=tr.y,n[5]=so.y,n[9]=Oi.y,n[2]=tr.z,n[6]=so.z,n[10]=Oi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],m=i[13],f=i[2],v=i[6],g=i[10],y=i[14],x=i[3],b=i[7],S=i[11],P=i[15],C=n[0],O=n[4],F=n[8],E=n[12],R=n[1],j=n[5],Y=n[9],K=n[13],ee=n[2],ne=n[6],oe=n[10],fe=n[14],me=n[3],Se=n[7],Be=n[11],re=n[15];return s[0]=a*C+o*R+l*ee+c*me,s[4]=a*O+o*j+l*ne+c*Se,s[8]=a*F+o*Y+l*oe+c*Be,s[12]=a*E+o*K+l*fe+c*re,s[1]=h*C+u*R+d*ee+m*me,s[5]=h*O+u*j+d*ne+m*Se,s[9]=h*F+u*Y+d*oe+m*Be,s[13]=h*E+u*K+d*fe+m*re,s[2]=f*C+v*R+g*ee+y*me,s[6]=f*O+v*j+g*ne+y*Se,s[10]=f*F+v*Y+g*oe+y*Be,s[14]=f*E+v*K+g*fe+y*re,s[3]=x*C+b*R+S*ee+P*me,s[7]=x*O+b*j+S*ne+P*Se,s[11]=x*F+b*Y+S*oe+P*Be,s[15]=x*E+b*K+S*fe+P*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],n=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],m=e[14];return e[3]*(+s*l*u-n*c*u-s*o*d+i*c*d+n*o*m-i*l*m)+e[7]*(+t*l*m-t*c*d+s*a*d-n*a*m+n*c*h-s*l*h)+e[11]*(+t*c*u-t*o*m-s*a*u+i*a*m+s*o*h-i*c*h)+e[15]*(-n*o*h-t*l*u+t*o*d+n*a*u-i*a*d+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let n=this.elements;return e.isVector3?(n[12]=e.x,n[13]=e.y,n[14]=e.z):(n[12]=e,n[13]=t,n[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],m=e[11],f=e[12],v=e[13],g=e[14],y=e[15],x=u*g*c-v*d*c+v*l*m-o*g*m-u*l*y+o*d*y,b=f*d*c-h*g*c-f*l*m+a*g*m+h*l*y-a*d*y,S=h*v*c-f*u*c+f*o*m-a*v*m-h*o*y+a*u*y,P=f*u*l-h*v*l-f*o*d+a*v*d+h*o*g-a*u*g,C=t*x+i*b+n*S+s*P;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/C;return e[0]=x*O,e[1]=(v*d*s-u*g*s-v*n*m+i*g*m+u*n*y-i*d*y)*O,e[2]=(o*g*s-v*l*s+v*n*c-i*g*c-o*n*y+i*l*y)*O,e[3]=(u*l*s-o*d*s-u*n*c+i*d*c+o*n*m-i*l*m)*O,e[4]=b*O,e[5]=(h*g*s-f*d*s+f*n*m-t*g*m-h*n*y+t*d*y)*O,e[6]=(f*l*s-a*g*s-f*n*c+t*g*c+a*n*y-t*l*y)*O,e[7]=(a*d*s-h*l*s+h*n*c-t*d*c-a*n*m+t*l*m)*O,e[8]=S*O,e[9]=(f*u*s-h*v*s-f*i*m+t*v*m+h*i*y-t*u*y)*O,e[10]=(a*v*s-f*o*s+f*i*c-t*v*c-a*i*y+t*o*y)*O,e[11]=(h*o*s-a*u*s-h*i*c+t*u*c+a*i*m-t*o*m)*O,e[12]=P*O,e[13]=(h*v*n-f*u*n+f*i*d-t*v*d-h*i*g+t*u*g)*O,e[14]=(f*o*n-a*v*n-f*i*l+t*v*l+a*i*g-t*o*g)*O,e[15]=(a*u*n-h*o*n+h*i*l-t*u*l-a*i*d+t*o*d)*O,this}scale(e){let t=this.elements,i=e.x,n=e.y,s=e.z;return t[0]*=i,t[4]*=n,t[8]*=s,t[1]*=i,t[5]*=n,t[9]*=s,t[2]*=i,t[6]*=n,t[10]*=s,t[3]*=i,t[7]*=n,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],n=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,n))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),n=Math.sin(t),s=1-i,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,n,s,a){return this.set(1,i,s,0,e,1,a,0,t,n,1,0,0,0,0,1),this}compose(e,t,i){let n=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,u=o+o,d=s*c,m=s*h,f=s*u,v=a*h,g=a*u,y=o*u,x=l*c,b=l*h,S=l*u,P=i.x,C=i.y,O=i.z;return n[0]=(1-(v+y))*P,n[1]=(m+S)*P,n[2]=(f-b)*P,n[3]=0,n[4]=(m-S)*C,n[5]=(1-(d+y))*C,n[6]=(g+x)*C,n[7]=0,n[8]=(f+b)*O,n[9]=(g-x)*O,n[10]=(1-(d+v))*O,n[11]=0,n[12]=e.x,n[13]=e.y,n[14]=e.z,n[15]=1,this}decompose(e,t,i){let n=this.elements,s=ss.set(n[0],n[1],n[2]).length(),a=ss.set(n[4],n[5],n[6]).length(),o=ss.set(n[8],n[9],n[10]).length();this.determinant()<0&&(s=-s),e.x=n[12],e.y=n[13],e.z=n[14],un.copy(this);let l=1/s,c=1/a,h=1/o;return un.elements[0]*=l,un.elements[1]*=l,un.elements[2]*=l,un.elements[4]*=c,un.elements[5]*=c,un.elements[6]*=c,un.elements[8]*=h,un.elements[9]*=h,un.elements[10]*=h,t.setFromRotationMatrix(un),i.x=s,i.y=a,i.z=o,this}makePerspective(e,t,i,n,s,a,o=2e3){let l=this.elements,c=2*s/(t-e),h=2*s/(i-n),u=(t+e)/(t-e),d=(i+n)/(i-n),m,f;if(o===Rs)m=-(a+s)/(a-s),f=-2*a*s/(a-s);else{if(o!==Vo)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);m=-a/(a-s),f=-a*s/(a-s)}return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=f,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,n,s,a,o=2e3){let l=this.elements,c=1/(t-e),h=1/(i-n),u=1/(a-s),d=(t+e)*c,m=(i+n)*h,f,v;if(o===Rs)f=(a+s)*u,v=-2*u;else{if(o!==Vo)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);f=s*u,v=-1*u}return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=v,l[14]=-f,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<16;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ss=new T,un=new Pe,C_=new T(0,0,0),P_=new T(1,1,1),tr=new T,so=new T,Oi=new T,im=new Pe,nm=new Me,Ut=class r{constructor(e=0,t=0,i=0,n=r.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=n}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,n=this._order){return this._x=e,this._y=t,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let n=e.elements,s=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],m=n[10];switch(t){case"XYZ":this._y=Math.asin(ei(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ei(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(ei(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-ei(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,m),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ei(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-ei(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return im.makeRotationFromQuaternion(e),this.setFromRotationMatrix(im,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return nm.setFromEuler(this),this.setFromQuaternion(nm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ut.DEFAULT_ORDER="XYZ";var xa=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return!!(this.mask&e.mask)}isEnabled(e){return!!(this.mask&1<<e)}},L_=0,rm=new T,as=new Me,Dn=new Pe,ao=new T,ia=new T,I_=new T,N_=new Me,sm=new T(1,0,0),am=new T(0,1,0),om=new T(0,0,1),lm={type:"added"},k_={type:"removed"},os={type:"childadded",child:null},cc={type:"childremoved",child:null},Mt=class r extends jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:L_++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let e=new T,t=new Ut,i=new Me,n=new T(1,1,1);t._onChange(function(){i.setFromEuler(t,!1)}),i._onChange(function(){t.setFromQuaternion(i,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Pe},normalMatrix:{value:new Ge}}),this.matrix=new Pe,this.matrixWorld=new Pe,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return as.setFromAxisAngle(e,t),this.quaternion.multiply(as),this}rotateOnWorldAxis(e,t){return as.setFromAxisAngle(e,t),this.quaternion.premultiply(as),this}rotateX(e){return this.rotateOnAxis(sm,e)}rotateY(e){return this.rotateOnAxis(am,e)}rotateZ(e){return this.rotateOnAxis(om,e)}translateOnAxis(e,t){return rm.copy(e).applyQuaternion(this.quaternion),this.position.add(rm.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(sm,e)}translateY(e){return this.translateOnAxis(am,e)}translateZ(e){return this.translateOnAxis(om,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Dn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ao.copy(e):ao.set(e,t,i);let n=this.parent;this.updateWorldMatrix(!0,!1),ia.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dn.lookAt(ia,ao,this.up):Dn.lookAt(ao,ia,this.up),this.quaternion.setFromRotationMatrix(Dn),n&&(Dn.extractRotation(n.matrixWorld),as.setFromRotationMatrix(Dn),this.quaternion.premultiply(as.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(lm),os.child=e,this.dispatchEvent(os),os.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(k_),cc.child=e,this.dispatchEvent(cc),cc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Dn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Dn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Dn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(lm),os.child=e,this.dispatchEvent(os),os.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,n=this.children.length;i<n;i++){let s=this.children[i].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ia,e,I_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ia,N_,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let n={};function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.visibility=this._visibility,n.active=this._active,n.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.geometryCount=this._geometryCount,n.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(n.boundingSphere={center:n.boundingSphere.center.toArray(),radius:n.boundingSphere.radius}),this.boundingBox!==null&&(n.boundingBox={min:n.boundingBox.min.toArray(),max:n.boundingBox.max.toArray()})),this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(e.shapes,u)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));n.material=o}else n.material=s(e.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),m=a(e.animations),f=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),m.length>0&&(i.animations=m),f.length>0&&(i.nodes=f)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let n=e.children[i];this.add(n.clone())}return this}};Mt.DEFAULT_UP=new T(0,1,0),Mt.DEFAULT_MATRIX_AUTO_UPDATE=!0,Mt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var dn=new T,Fn=new T,hc=new T,Bn=new T,ls=new T,cs=new T,cm=new T,uc=new T,dc=new T,mc=new T,pc=new Tt,fc=new Tt,gc=new Tt,rr=class r{constructor(e=new T,t=new T,i=new T){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,n){n.subVectors(i,t),dn.subVectors(e,t),n.cross(dn);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(e,t,i,n,s){dn.subVectors(n,t),Fn.subVectors(i,t),hc.subVectors(e,t);let a=dn.dot(dn),o=dn.dot(Fn),l=dn.dot(hc),c=Fn.dot(Fn),h=Fn.dot(hc),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let d=1/u,m=(c*l-o*h)*d,f=(a*h-o*l)*d;return s.set(1-m-f,f,m)}static containsPoint(e,t,i,n){return this.getBarycoord(e,t,i,n,Bn)!==null&&Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(e,t,i,n,s,a,o,l){return this.getBarycoord(e,t,i,n,Bn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Bn.x),l.addScaledVector(a,Bn.y),l.addScaledVector(o,Bn.z),l)}static getInterpolatedAttribute(e,t,i,n,s,a){return pc.setScalar(0),fc.setScalar(0),gc.setScalar(0),pc.fromBufferAttribute(e,t),fc.fromBufferAttribute(e,i),gc.fromBufferAttribute(e,n),a.setScalar(0),a.addScaledVector(pc,s.x),a.addScaledVector(fc,s.y),a.addScaledVector(gc,s.z),a}static isFrontFacing(e,t,i,n){return dn.subVectors(i,t),Fn.subVectors(e,t),dn.cross(Fn).dot(n)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,n){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[n]),this}setFromAttributeAndIndices(e,t,i,n){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return dn.subVectors(this.c,this.b),Fn.subVectors(this.a,this.b),.5*dn.cross(Fn).length()}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return r.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return r.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,n,s){return r.getInterpolation(e,this.a,this.b,this.c,t,i,n,s)}containsPoint(e){return r.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return r.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,n=this.b,s=this.c,a,o;ls.subVectors(n,i),cs.subVectors(s,i),uc.subVectors(e,i);let l=ls.dot(uc),c=cs.dot(uc);if(l<=0&&c<=0)return t.copy(i);dc.subVectors(e,n);let h=ls.dot(dc),u=cs.dot(dc);if(h>=0&&u<=h)return t.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(i).addScaledVector(ls,a);mc.subVectors(e,s);let m=ls.dot(mc),f=cs.dot(mc);if(f>=0&&m<=f)return t.copy(s);let v=m*c-l*f;if(v<=0&&c>=0&&f<=0)return o=c/(c-f),t.copy(i).addScaledVector(cs,o);let g=h*f-m*u;if(g<=0&&u-h>=0&&m-f>=0)return cm.subVectors(s,n),o=(u-h)/(u-h+(m-f)),t.copy(n).addScaledVector(cm,o);let y=1/(g+v+d);return a=v*y,o=d*y,t.copy(i).addScaledVector(ls,a).addScaledVector(cs,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Rp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ir={h:0,s:0,l:0},oo={h:0,s:0,l:0};function _c(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+6*(e-r)*t:t<.5?e:t<2/3?r+6*(e-r)*(2/3-t):r}var Ae=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let n=e;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(255&e)/255,pt.toWorkingColorSpace(this,t),this}setRGB(e,t,i,n=pt.workingColorSpace){return this.r=e,this.g=t,this.b=i,pt.toWorkingColorSpace(this,n),this}setHSL(e,t,i,n=pt.workingColorSpace){if(e=ph(e,1),t=ei(t,0,1),i=ei(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,a=2*i-s;this.r=_c(a,s,e+1/3),this.g=_c(a,s,e),this.b=_c(a,s,e-1/3)}return pt.toWorkingColorSpace(this,n),this}setStyle(e,t=Xt){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=n[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){let i=Rp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Gn(e.r),this.g=Gn(e.g),this.b=Gn(e.b),this}copyLinearToSRGB(e){return this.r=xs(e.r),this.g=xs(e.g),this.b=xs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return pt.fromWorkingColorSpace(vi.copy(this),e),65536*Math.round(ei(255*vi.r,0,255))+256*Math.round(ei(255*vi.g,0,255))+Math.round(ei(255*vi.b,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.fromWorkingColorSpace(vi.copy(this),t);let i=vi.r,n=vi.g,s=vi.b,a=Math.max(i,n,s),o=Math.min(i,n,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-s)/u+(n<s?6:0);break;case n:l=(s-i)/u+2;break;case s:l=(i-n)/u+4}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=pt.workingColorSpace){return pt.fromWorkingColorSpace(vi.copy(this),t),e.r=vi.r,e.g=vi.g,e.b=vi.b,e}getStyle(e=Xt){pt.fromWorkingColorSpace(vi.copy(this),e);let t=vi.r,i=vi.g,n=vi.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(255*t)},${Math.round(255*i)},${Math.round(255*n)})`}offsetHSL(e,t,i){return this.getHSL(ir),this.setHSL(ir.h+e,ir.s+t,ir.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ir),e.getHSL(oo);let i=da(ir.h,oo.h,t),n=da(ir.s,oo.s,t),s=da(ir.l,oo.l,t);return this.setHSL(i,n,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,n=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*n,this.g=s[1]*t+s[4]*i+s[7]*n,this.b=s[2]*t+s[5]*i+s[8]*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vi=new Ae;Ae.NAMES=Rp;var U_=0,wi=class extends jn{static get type(){return"Material"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:U_++}),this.uuid=Xi(),this.name="",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Dc,this.blendDst=Fc,this.blendEquation=Br,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=es,this.stencilZFail=es,this.stencilZPass=es,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let n=this[t];n!==void 0?n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[t]=i:console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`)}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};function n(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(i.blending=this.blending),this.side!==0&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Dc&&(i.blendSrc=this.blendSrc),this.blendDst!==Fc&&(i.blendDst=this.blendDst),this.blendEquation!==Br&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==es&&(i.stencilFail=this.stencilFail),this.stencilZFail!==es&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==es&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData),t){let s=n(e.textures),a=n(e.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let n=t.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},yi=class extends wi{static get type(){return"MeshBasicMaterial"}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},FM=O_();function O_(){let r=new ArrayBuffer(4),e=new Float32Array(r),t=new Uint32Array(r),i=new Uint32Array(512),n=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[256|l]=32768,n[l]=24,n[256|l]=24):c<-14?(i[l]=1024>>-c-14,i[256|l]=1024>>-c-14|32768,n[l]=-c-1,n[256|l]=-c-1):c<=15?(i[l]=c+15<<10,i[256|l]=c+15<<10|32768,n[l]=13,n[256|l]=13):c<128?(i[l]=31744,i[256|l]=64512,n[l]=24,n[256|l]=24):(i[l]=31744,i[256|l]=64512,n[l]=13,n[256|l]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(8388608&c);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:i,shiftTable:n,mantissaTable:s,exponentTable:a,offsetTable:o}}var Jt=new T,lo=new pe,Qe=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=mh,this.updateRanges=[],this.gpuType=pn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[e+n]=t.array[i+n];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)lo.fromBufferAttribute(this,t),lo.applyMatrix3(e),this.setXY(t,lo.x,lo.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=mn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Rt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=mn(t,this.array)),t}setX(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=mn(t,this.array)),t}setY(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=mn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=mn(t,this.array)),t}setW(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,n){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array),n=Rt(n,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this}setXYZW(e,t,i,n,s){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array),n=Rt(n,this.array),s=Rt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==mh&&(e.usage=this.usage),e}};var Go=class extends Qe{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Wo=class extends Qe{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Xe=class extends Qe{constructor(e,t,i){super(new Float32Array(e),t,i)}},D_=0,ji=new Pe,vc=new Mt,hs=new T,Di=new ii,na=new ii,oi=new T,et=class r extends jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:D_++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ap(e)?Wo:Go)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Ge().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ji.makeRotationFromQuaternion(e),this.applyMatrix4(ji),this}rotateX(e){return ji.makeRotationX(e),this.applyMatrix4(ji),this}rotateY(e){return ji.makeRotationY(e),this.applyMatrix4(ji),this}rotateZ(e){return ji.makeRotationZ(e),this.applyMatrix4(ji),this}translate(e,t,i){return ji.makeTranslation(e,t,i),this.applyMatrix4(ji),this}scale(e,t,i){return ji.makeScale(e,t,i),this.applyMatrix4(ji),this}lookAt(e){return vc.lookAt(e),vc.updateMatrix(),this.applyMatrix4(vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hs).negate(),this.translate(hs.x,hs.y,hs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let n=0,s=e.length;n<s;n++){let a=e[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Xe(i,3))}else{for(let i=0,n=t.count;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),void this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,n=t.length;i<n;i++){let s=t[i];Di.setFromBufferAttribute(s),this.morphTargetsRelative?(oi.addVectors(this.boundingBox.min,Di.min),this.boundingBox.expandByPoint(oi),oi.addVectors(this.boundingBox.max,Di.max),this.boundingBox.expandByPoint(oi)):(this.boundingBox.expandByPoint(Di.min),this.boundingBox.expandByPoint(Di.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),void this.boundingSphere.set(new T,1/0);if(e){let i=this.boundingSphere.center;if(Di.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];na.setFromBufferAttribute(o),this.morphTargetsRelative?(oi.addVectors(Di.min,na.min),Di.expandByPoint(oi),oi.addVectors(Di.max,na.max),Di.expandByPoint(oi)):(Di.expandByPoint(na.min),Di.expandByPoint(na.max))}Di.getCenter(i);let n=0;for(let s=0,a=e.count;s<a;s++)oi.fromBufferAttribute(e,s),n=Math.max(n,i.distanceToSquared(oi));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)oi.fromBufferAttribute(o,c),l&&(hs.fromBufferAttribute(e,c),oi.add(hs)),n=Math.max(n,i.distanceToSquared(oi))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let i=t.position,n=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Qe(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let F=0;F<i.count;F++)o[F]=new T,l[F]=new T;let c=new T,h=new T,u=new T,d=new pe,m=new pe,f=new pe,v=new T,g=new T;function y(F,E,R){c.fromBufferAttribute(i,F),h.fromBufferAttribute(i,E),u.fromBufferAttribute(i,R),d.fromBufferAttribute(s,F),m.fromBufferAttribute(s,E),f.fromBufferAttribute(s,R),h.sub(c),u.sub(c),m.sub(d),f.sub(d);let j=1/(m.x*f.y-f.x*m.y);isFinite(j)&&(v.copy(h).multiplyScalar(f.y).addScaledVector(u,-m.y).multiplyScalar(j),g.copy(u).multiplyScalar(m.x).addScaledVector(h,-f.x).multiplyScalar(j),o[F].add(v),o[E].add(v),o[R].add(v),l[F].add(g),l[E].add(g),l[R].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let F=0,E=x.length;F<E;++F){let R=x[F],j=R.start;for(let Y=j,K=j+R.count;Y<K;Y+=3)y(e.getX(Y+0),e.getX(Y+1),e.getX(Y+2))}let b=new T,S=new T,P=new T,C=new T;function O(F){P.fromBufferAttribute(n,F),C.copy(P);let E=o[F];b.copy(E),b.sub(P.multiplyScalar(P.dot(E))).normalize(),S.crossVectors(C,E);let R=S.dot(l[F])<0?-1:1;a.setXYZW(F,b.x,b.y,b.z,R)}for(let F=0,E=x.length;F<E;++F){let R=x[F],j=R.start;for(let Y=j,K=j+R.count;Y<K;Y+=3)O(e.getX(Y+0)),O(e.getX(Y+1)),O(e.getX(Y+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Qe(new Float32Array(3*t.count),3),this.setAttribute("normal",i);else for(let d=0,m=i.count;d<m;d++)i.setXYZ(d,0,0,0);let n=new T,s=new T,a=new T,o=new T,l=new T,c=new T,h=new T,u=new T;if(e)for(let d=0,m=e.count;d<m;d+=3){let f=e.getX(d+0),v=e.getX(d+1),g=e.getX(d+2);n.fromBufferAttribute(t,f),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),o.fromBufferAttribute(i,f),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(f,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,m=t.count;d<m;d+=3)n.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)oi.fromBufferAttribute(e,t),oi.normalize(),e.setXYZ(t,oi.x,oi.y,oi.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),m=0,f=0;for(let v=0,g=l.length;v<g;v++){m=o.isInterleavedBufferAttribute?l[v]*o.data.stride+o.offset:l[v]*h;for(let y=0;y<h;y++)d[f++]=c[m++]}return new Qe(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new r,i=this.index.array,n=this.attributes;for(let o in n){let l=e(n[o],i);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let d=e(c[h],i);l.push(d)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let n={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let m=c[u];h.push(m.toJSON(e.data))}h.length>0&&(n[l]=h,s=!0)}s&&(e.data.morphAttributes=n,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone(t));let n=e.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],u=s[c];for(let d=0,m=u.length;d<m;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},hm=new Pe,kr=new Hr,co=new Pi,um=new T,ho=new T,uo=new T,mo=new T,yc=new T,po=new T,dm=new T,fo=new T,ft=class extends Mt{constructor(e=new et,t=new yi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let i=e[t[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=i.length;n<s;n++){let a=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}getVertexPosition(e,t){let i=this.geometry,n=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(n,e);let o=this.morphTargetInfluences;if(s&&o){po.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],u=s[l];h!==0&&(yc.fromBufferAttribute(u,e),a?po.addScaledVector(yc,h):po.addScaledVector(yc.sub(t),h))}t.add(po)}return t}raycast(e,t){let i=this.geometry,n=this.material,s=this.matrixWorld;if(n!==void 0){if(i.boundingSphere===null&&i.computeBoundingSphere(),co.copy(i.boundingSphere),co.applyMatrix4(s),kr.copy(e.ray).recast(e.near),co.containsPoint(kr.origin)===!1&&(kr.intersectSphere(co,um)===null||kr.origin.distanceToSquared(um)>(e.far-e.near)**2))return;hm.copy(s).invert(),kr.copy(e.ray).applyMatrix4(hm),i.boundingBox!==null&&kr.intersectsBox(i.boundingBox)===!1||this._computeIntersections(e,t,kr)}}_computeIntersections(e,t,i){let n,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,m=s.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,v=d.length;f<v;f++){let g=d[f],y=a[g.materialIndex];for(let x=Math.max(g.start,m.start),b=Math.min(o.count,Math.min(g.start+g.count,m.start+m.count));x<b;x+=3)n=go(this,y,e,i,c,h,u,o.getX(x),o.getX(x+1),o.getX(x+2)),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}else for(let f=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);f<v;f+=3)n=go(this,a,e,i,c,h,u,o.getX(f),o.getX(f+1),o.getX(f+2)),n&&(n.faceIndex=Math.floor(f/3),t.push(n));else if(l!==void 0)if(Array.isArray(a))for(let f=0,v=d.length;f<v;f++){let g=d[f],y=a[g.materialIndex];for(let x=Math.max(g.start,m.start),b=Math.min(l.count,Math.min(g.start+g.count,m.start+m.count));x<b;x+=3)n=go(this,y,e,i,c,h,u,x,x+1,x+2),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}else for(let f=Math.max(0,m.start),v=Math.min(l.count,m.start+m.count);f<v;f+=3)n=go(this,a,e,i,c,h,u,f,f+1,f+2),n&&(n.faceIndex=Math.floor(f/3),t.push(n))}};function go(r,e,t,i,n,s,a,o,l,c){r.getVertexPosition(o,ho),r.getVertexPosition(l,uo),r.getVertexPosition(c,mo);let h=function(u,d,m,f,v,g,y,x){let b;if(b=d.side===1?f.intersectTriangle(y,g,v,!0,x):f.intersectTriangle(v,g,y,d.side===0,x),b===null)return null;fo.copy(x),fo.applyMatrix4(u.matrixWorld);let S=m.ray.origin.distanceTo(fo);return S<m.near||S>m.far?null:{distance:S,point:fo.clone(),object:u}}(r,e,t,i,ho,uo,mo,dm);if(h){let u=new T;rr.getBarycoord(dm,ho,uo,mo,u),n&&(h.uv=rr.getInterpolatedAttribute(n,o,l,c,u,new pe)),s&&(h.uv1=rr.getInterpolatedAttribute(s,o,l,c,u,new pe)),a&&(h.normal=rr.getInterpolatedAttribute(a,o,l,c,u,new T),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new T,materialIndex:0};rr.getNormal(ho,uo,mo,d.normal),h.face=d,h.barycoord=u}return h}var hr=class r extends et{constructor(e=1,t=1,i=1,n=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:n,heightSegments:s,depthSegments:a};let o=this;n=Math.floor(n),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,m=0;function f(v,g,y,x,b,S,P,C,O,F,E){let R=S/O,j=P/F,Y=S/2,K=P/2,ee=C/2,ne=O+1,oe=F+1,fe=0,me=0,Se=new T;for(let Be=0;Be<oe;Be++){let re=Be*j-K;for(let _e=0;_e<ne;_e++){let Ie=_e*R-Y;Se[v]=Ie*x,Se[g]=re*b,Se[y]=ee,c.push(Se.x,Se.y,Se.z),Se[v]=0,Se[g]=0,Se[y]=C>0?1:-1,h.push(Se.x,Se.y,Se.z),u.push(_e/O),u.push(1-Be/F),fe+=1}}for(let Be=0;Be<F;Be++)for(let re=0;re<O;re++){let _e=d+re+ne*Be,Ie=d+re+ne*(Be+1),Ne=d+(re+1)+ne*(Be+1),Ee=d+(re+1)+ne*Be;l.push(_e,Ie,Ee),l.push(Ie,Ne,Ee),me+=6}o.addGroup(m,me,E),m+=me,d+=fe}f("z","y","x",-1,-1,i,t,e,a,s,0),f("z","y","x",1,-1,i,t,-e,a,s,1),f("x","z","y",1,1,e,i,t,n,a,2),f("x","z","y",1,-1,e,i,-t,n,a,3),f("x","y","z",1,-1,e,t,i,n,s,4),f("x","y","z",-1,-1,e,t,-i,n,s,5),this.setIndex(l),this.setAttribute("position",new Xe(c,3)),this.setAttribute("normal",new Xe(h,3)),this.setAttribute("uv",new Xe(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ps(r){let e={};for(let t in r){e[t]={};for(let i in r[t]){let n=r[t][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=n.clone():Array.isArray(n)?e[t][i]=n.slice():e[t][i]=n}}return e}function Si(r){let e={};for(let t=0;t<r.length;t++){let i=Ps(r[t]);for(let n in i)e[n]=i[n]}return e}function Cp(r){let e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:pt.workingColorSpace}var Mu={clone:Ps,merge:Si},Yi=class extends wi{static get type(){return"ShaderMaterial"}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ps(e.uniforms),this.uniformsGroups=function(t){let i=[];for(let n=0;n<t.length;n++)i.push(t[n].clone());return i}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let s=this.uniforms[n].value;s&&s.isTexture?t.uniforms[n]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[n]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[n]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[n]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[n]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[n]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[n]={type:"m4",value:s.toArray()}:t.uniforms[n]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Ma=class extends Mt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Pe,this.projectionMatrix=new Pe,this.projectionMatrixInverse=new Pe,this.coordinateSystem=Rs}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},nr=new T,mm=new pe,pm=new pe,ti=class extends Ma{constructor(e=50,t=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=2*Cs*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(.5*ys*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return 2*Cs*Math.atan(Math.tan(.5*ys*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){nr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(nr.x,nr.y).multiplyScalar(-e/nr.z),nr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(nr.x,nr.y).multiplyScalar(-e/nr.z)}getViewSize(e,t){return this.getViewBounds(e,mm,pm),t.subVectors(pm,mm)}setViewOffset(e,t,i,n,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(.5*ys*this.fov)/this.zoom,i=2*t,n=this.aspect*i,s=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*n/l,t-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},us=-90,vh=class extends Mt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new ti(us,1,e,t);n.layers=this.layers,this.add(n);let s=new ti(us,1,e,t);s.layers=this.layers,this.add(s);let a=new ti(us,1,e,t);a.layers=this.layers,this.add(a);let o=new ti(us,1,e,t);o.layers=this.layers,this.add(o);let l=new ti(us,1,e,t);l.layers=this.layers,this.add(l);let c=new ti(us,1,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,n,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===Rs)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else{if(e!==Vo)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1)}for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,n),e.render(t,s),e.setRenderTarget(i,1,n),e.render(t,a),e.setRenderTarget(i,2,n),e.render(t,o),e.setRenderTarget(i,3,n),e.render(t,l),e.setRenderTarget(i,4,n),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,n),e.render(t,h),e.setRenderTarget(u,d,m),e.xr.enabled=f,i.texture.needsPMREMUpdate=!0}},jo=class extends li{constructor(e,t,i,n,s,a,o,l,c,h){super(e=e!==void 0?e:[],t=t!==void 0?t:bs,i,n,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},yh=class extends Xn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},n=[i,i,i,i,i,i];this.texture=new jo(n,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Fi}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new hr(5,5,5),s=new Yi({name:"CubemapFromEquirect",uniforms:Ps(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=t;let a=new ft(n,s),o=t.minFilter;return t.minFilter===Hn&&(t.minFilter=Fi),new vh(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,i,n){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,n);e.setRenderTarget(s)}},xc=new T,F_=new T,B_=new Ge,zn=class{constructor(e=new T(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,n){return this.normal.set(e,t,i),this.constant=n,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let n=xc.subVectors(i,t).cross(F_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(n,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(xc),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/n;return s<0||s>1?null:t.copy(e.start).addScaledVector(i,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||B_.getNormalMatrix(e),n=this.coplanarPoint(xc).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ur=new Pi,_o=new T,Ls=class{constructor(e=new zn,t=new zn,i=new zn,n=new zn,s=new zn,a=new zn){this.planes=[e,t,i,n,s,a]}set(e,t,i,n,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=2e3){let i=this.planes,n=e.elements,s=n[0],a=n[1],o=n[2],l=n[3],c=n[4],h=n[5],u=n[6],d=n[7],m=n[8],f=n[9],v=n[10],g=n[11],y=n[12],x=n[13],b=n[14],S=n[15];if(i[0].setComponents(l-s,d-c,g-m,S-y).normalize(),i[1].setComponents(l+s,d+c,g+m,S+y).normalize(),i[2].setComponents(l+a,d+h,g+f,S+x).normalize(),i[3].setComponents(l-a,d-h,g-f,S-x).normalize(),i[4].setComponents(l-o,d-u,g-v,S-b).normalize(),t===Rs)i[5].setComponents(l+o,d+u,g+v,S+b).normalize();else{if(t!==Vo)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);i[5].setComponents(o,u,v,b).normalize()}return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ur.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ur.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ur)}intersectsSprite(e){return Ur.center.set(0,0,0),Ur.radius=.7071067811865476,Ur.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ur)}intersectsSphere(e){let t=this.planes,i=e.center,n=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let n=t[i];if(_o.x=n.normal.x>0?e.max.x:e.min.x,_o.y=n.normal.y>0?e.max.y:e.min.y,_o.z=n.normal.z>0?e.max.z:e.min.z,n.distanceToPoint(_o)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Pp(){let r=null,e=!1,t=null,i=null;function n(s,a){t(s,a),i=r.requestAnimationFrame(n)}return{start:function(){e!==!0&&t!==null&&(i=r.requestAnimationFrame(n),e=!0)},stop:function(){r.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function V_(r){let e=new WeakMap;return{get:function(t){return t.isInterleavedBufferAttribute&&(t=t.data),e.get(t)},remove:function(t){t.isInterleavedBufferAttribute&&(t=t.data);let i=e.get(t);i&&(r.deleteBuffer(i.buffer),e.delete(t))},update:function(t,i){if(t.isInterleavedBufferAttribute&&(t=t.data),t.isGLBufferAttribute){let s=e.get(t);return void((!s||s.version<t.version)&&e.set(t,{buffer:t.buffer,type:t.type,bytesPerElement:t.elementSize,version:t.version}))}let n=e.get(t);if(n===void 0)e.set(t,function(s,a){let o=s.array,l=s.usage,c=o.byteLength,h=r.createBuffer(),u;if(r.bindBuffer(a,h),r.bufferData(a,o,l),s.onUploadCallback(),o instanceof Float32Array)u=r.FLOAT;else if(o instanceof Uint16Array)u=s.isFloat16BufferAttribute?r.HALF_FLOAT:r.UNSIGNED_SHORT;else if(o instanceof Int16Array)u=r.SHORT;else if(o instanceof Uint32Array)u=r.UNSIGNED_INT;else if(o instanceof Int32Array)u=r.INT;else if(o instanceof Int8Array)u=r.BYTE;else if(o instanceof Uint8Array)u=r.UNSIGNED_BYTE;else{if(!(o instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+o);u=r.UNSIGNED_BYTE}return{buffer:h,type:u,bytesPerElement:o.BYTES_PER_ELEMENT,version:s.version,size:c}}(t,i));else if(n.version<t.version){if(n.size!==t.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(s,a,o){let l=a.array,c=a.updateRanges;if(r.bindBuffer(o,s),c.length===0)r.bufferSubData(o,0,l);else{c.sort((u,d)=>u.start-d.start);let h=0;for(let u=1;u<c.length;u++){let d=c[h],m=c[u];m.start<=d.start+d.count+1?d.count=Math.max(d.count,m.start+m.count-d.start):(++h,c[h]=m)}c.length=h+1;for(let u=0,d=c.length;u<d;u++){let m=c[u];r.bufferSubData(o,m.start*l.BYTES_PER_ELEMENT,l,m.start,m.count)}a.clearUpdateRanges()}a.onUploadCallback()})(n.buffer,t,i),n.version=t.version}}}}var ur=class r extends et{constructor(e=1,t=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:n};let s=e/2,a=t/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=e/o,d=t/l,m=[],f=[],v=[],g=[];for(let y=0;y<h;y++){let x=y*d-a;for(let b=0;b<c;b++){let S=b*u-s;f.push(S,-x,0),v.push(0,0,1),g.push(b/o),g.push(1-y/l)}}for(let y=0;y<l;y++)for(let x=0;x<o;x++){let b=x+c*y,S=x+c*(y+1),P=x+1+c*(y+1),C=x+1+c*y;m.push(b,S,C),m.push(S,P,C)}this.setIndex(m),this.setAttribute("position",new Xe(f,3)),this.setAttribute("normal",new Xe(v,3)),this.setAttribute("uv",new Xe(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.width,e.height,e.widthSegments,e.heightSegments)}},at={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Te={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ge}},envmap:{envMap:{value:null},envMapRotation:{value:new Ge},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ge},normalScale:{value:new pe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0},uvTransform:{value:new Ge}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new pe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ge},alphaMap:{value:null},alphaMapTransform:{value:new Ge},alphaTest:{value:0}}},bn={basic:{uniforms:Si([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:Si([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:Si([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:Si([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:Si([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:Si([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:Si([Te.points,Te.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:Si([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:Si([Te.common,Te.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:Si([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:Si([Te.sprite,Te.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new Ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ge}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distanceRGBA:{uniforms:Si([Te.common,Te.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distanceRGBA_vert,fragmentShader:at.distanceRGBA_frag},shadow:{uniforms:Si([Te.lights,Te.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};bn.physical={uniforms:Si([bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ge},clearcoatNormalScale:{value:new pe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ge},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ge},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ge},transmissionSamplerSize:{value:new pe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ge},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ge},anisotropyVector:{value:new pe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ge}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var vo={r:0,b:0,g:0},Or=new Ut,z_=new Pe;function H_(r,e,t,i,n,s,a){let o=new Ae(0),l,c,h=s===!0?0:1,u=null,d=0,m=null;function f(g){let y=g.isScene===!0?g.background:null;return y&&y.isTexture&&(y=(g.backgroundBlurriness>0?t:e).get(y)),y}function v(g,y){g.getRGB(vo,Cp(r)),i.buffers.color.setClear(vo.r,vo.g,vo.b,y,a)}return{getClearColor:function(){return o},setClearColor:function(g,y=1){o.set(g),h=y,v(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(g){h=g,v(o,h)},render:function(g){let y=!1,x=f(g);x===null?v(o,h):x&&x.isColor&&(v(x,1),y=!0);let b=r.xr.getEnvironmentBlendMode();b==="additive"?i.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(r.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))},addToRenderList:function(g,y){let x=f(y);x&&(x.isCubeTexture||x.mapping===Sl)?(c===void 0&&(c=new ft(new hr(1,1,1),new Yi({name:"BackgroundCubeMaterial",uniforms:Ps(bn.backgroundCube.uniforms),vertexShader:bn.backgroundCube.vertexShader,fragmentShader:bn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(b,S,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),Or.copy(y.backgroundRotation),Or.x*=-1,Or.y*=-1,Or.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Or.y*=-1,Or.z*=-1),c.material.uniforms.envMap.value=x,c.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(z_.makeRotationFromEuler(Or)),c.material.toneMapped=pt.getTransfer(x.colorSpace)!==Lt,u===x&&d===x.version&&m===r.toneMapping||(c.material.needsUpdate=!0,u=x,d=x.version,m=r.toneMapping),c.layers.enableAll(),g.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new ft(new ur(2,2),new Yi({name:"BackgroundMaterial",uniforms:Ps(bn.background.uniforms),vertexShader:bn.background.vertexShader,fragmentShader:bn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=pt.getTransfer(x.colorSpace)!==Lt,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),u===x&&d===x.version&&m===r.toneMapping||(l.material.needsUpdate=!0,u=x,d=x.version,m=r.toneMapping),l.layers.enableAll(),g.unshift(l,l.geometry,l.material,0,0,null))}}}function G_(r,e){let t=r.getParameter(r.MAX_VERTEX_ATTRIBS),i={},n=c(null),s=n,a=!1;function o(y){return r.bindVertexArray(y)}function l(y){return r.deleteVertexArray(y)}function c(y){let x=[],b=[],S=[];for(let P=0;P<t;P++)x[P]=0,b[P]=0,S[P]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:x,enabledAttributes:b,attributeDivisors:S,object:y,attributes:{},index:null}}function h(){let y=s.newAttributes;for(let x=0,b=y.length;x<b;x++)y[x]=0}function u(y){d(y,0)}function d(y,x){let b=s.newAttributes,S=s.enabledAttributes,P=s.attributeDivisors;b[y]=1,S[y]===0&&(r.enableVertexAttribArray(y),S[y]=1),P[y]!==x&&(r.vertexAttribDivisor(y,x),P[y]=x)}function m(){let y=s.newAttributes,x=s.enabledAttributes;for(let b=0,S=x.length;b<S;b++)x[b]!==y[b]&&(r.disableVertexAttribArray(b),x[b]=0)}function f(y,x,b,S,P,C,O){O===!0?r.vertexAttribIPointer(y,x,b,P,C):r.vertexAttribPointer(y,x,b,S,P,C)}function v(){g(),a=!0,s!==n&&(s=n,o(s.object))}function g(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:function(y,x,b,S,P){let C=!1,O=function(F,E,R){let j=R.wireframe===!0,Y=i[F.id];Y===void 0&&(Y={},i[F.id]=Y);let K=Y[E.id];K===void 0&&(K={},Y[E.id]=K);let ee=K[j];return ee===void 0&&(ee=c(r.createVertexArray()),K[j]=ee),ee}(S,b,x);s!==O&&(s=O,o(s.object)),C=function(F,E,R,j){let Y=s.attributes,K=E.attributes,ee=0,ne=R.getAttributes();for(let oe in ne)if(ne[oe].location>=0){let fe=Y[oe],me=K[oe];if(me===void 0&&(oe==="instanceMatrix"&&F.instanceMatrix&&(me=F.instanceMatrix),oe==="instanceColor"&&F.instanceColor&&(me=F.instanceColor)),fe===void 0||fe.attribute!==me||me&&fe.data!==me.data)return!0;ee++}return s.attributesNum!==ee||s.index!==j}(y,S,b,P),C&&function(F,E,R,j){let Y={},K=E.attributes,ee=0,ne=R.getAttributes();for(let oe in ne)if(ne[oe].location>=0){let fe=K[oe];fe===void 0&&(oe==="instanceMatrix"&&F.instanceMatrix&&(fe=F.instanceMatrix),oe==="instanceColor"&&F.instanceColor&&(fe=F.instanceColor));let me={};me.attribute=fe,fe&&fe.data&&(me.data=fe.data),Y[oe]=me,ee++}s.attributes=Y,s.attributesNum=ee,s.index=j}(y,S,b,P),P!==null&&e.update(P,r.ELEMENT_ARRAY_BUFFER),(C||a)&&(a=!1,function(F,E,R,j){h();let Y=j.attributes,K=R.getAttributes(),ee=E.defaultAttributeValues;for(let ne in K){let oe=K[ne];if(oe.location>=0){let fe=Y[ne];if(fe===void 0&&(ne==="instanceMatrix"&&F.instanceMatrix&&(fe=F.instanceMatrix),ne==="instanceColor"&&F.instanceColor&&(fe=F.instanceColor)),fe!==void 0){let me=fe.normalized,Se=fe.itemSize,Be=e.get(fe);if(Be===void 0)continue;let re=Be.buffer,_e=Be.type,Ie=Be.bytesPerElement,Ne=_e===r.INT||_e===r.UNSIGNED_INT||fe.gpuType===mu;if(fe.isInterleavedBufferAttribute){let Ee=fe.data,U=Ee.stride,N=fe.offset;if(Ee.isInstancedInterleavedBuffer){for(let W=0;W<oe.locationSize;W++)d(oe.location+W,Ee.meshPerAttribute);F.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let W=0;W<oe.locationSize;W++)u(oe.location+W);r.bindBuffer(r.ARRAY_BUFFER,re);for(let W=0;W<oe.locationSize;W++)f(oe.location+W,Se/oe.locationSize,_e,me,U*Ie,(N+Se/oe.locationSize*W)*Ie,Ne)}else{if(fe.isInstancedBufferAttribute){for(let Ee=0;Ee<oe.locationSize;Ee++)d(oe.location+Ee,fe.meshPerAttribute);F.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=fe.meshPerAttribute*fe.count)}else for(let Ee=0;Ee<oe.locationSize;Ee++)u(oe.location+Ee);r.bindBuffer(r.ARRAY_BUFFER,re);for(let Ee=0;Ee<oe.locationSize;Ee++)f(oe.location+Ee,Se/oe.locationSize,_e,me,Se*Ie,Se/oe.locationSize*Ee*Ie,Ne)}}else if(ee!==void 0){let me=ee[ne];if(me!==void 0)switch(me.length){case 2:r.vertexAttrib2fv(oe.location,me);break;case 3:r.vertexAttrib3fv(oe.location,me);break;case 4:r.vertexAttrib4fv(oe.location,me);break;default:r.vertexAttrib1fv(oe.location,me)}}}}m()}(y,x,b,S),P!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(P).buffer))},reset:v,resetDefaultState:g,dispose:function(){v();for(let y in i){let x=i[y];for(let b in x){let S=x[b];for(let P in S)l(S[P].object),delete S[P];delete x[b]}delete i[y]}},releaseStatesOfGeometry:function(y){if(i[y.id]===void 0)return;let x=i[y.id];for(let b in x){let S=x[b];for(let P in S)l(S[P].object),delete S[P];delete x[b]}delete i[y.id]},releaseStatesOfProgram:function(y){for(let x in i){let b=i[x];if(b[y.id]===void 0)continue;let S=b[y.id];for(let P in S)l(S[P].object),delete S[P];delete b[y.id]}},initAttributes:h,enableAttribute:u,disableUnusedAttributes:m}}function W_(r,e,t){let i;function n(s,a,o){o!==0&&(r.drawArraysInstanced(i,s,a,o),t.update(a,i,o))}this.setMode=function(s){i=s},this.render=function(s,a){r.drawArrays(i,s,a),t.update(a,i,1)},this.renderInstances=n,this.renderMultiDraw=function(s,a,o){if(o===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,s,0,a,0,o);let l=0;for(let c=0;c<o;c++)l+=a[c];t.update(l,i,1)},this.renderMultiDrawInstances=function(s,a,o,l){if(o===0)return;let c=e.get("WEBGL_multi_draw");if(c===null)for(let h=0;h<s.length;h++)n(s[h],a[h],l[h]);else{c.multiDrawArraysInstancedWEBGL(i,s,0,a,0,l,0,o);let h=0;for(let u=0;u<o;u++)h+=a[u]*l[u];t.update(h,i,1)}}}function j_(r,e,t,i){let n;function s(d){if(d==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";d="mediump"}return d==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=t.precision!==void 0?t.precision:"highp",o=s(a);o!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",o,"instead."),a=o);let l=t.logarithmicDepthBuffer===!0,c=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),h=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),u=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS);return{isWebGL2:!0,getMaxAnisotropy:function(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let d=e.get("EXT_texture_filter_anisotropic");n=r.getParameter(d.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n},getMaxPrecision:s,textureFormatReadable:function(d){return d===fn||i.convert(d)===r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(d){let m=d===Ua&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(d!==cr&&i.convert(d)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&d!==pn&&!m)},precision:a,logarithmicDepthBuffer:l,reverseDepthBuffer:c,maxTextures:h,maxVertexTextures:u,maxTextureSize:r.getParameter(r.MAX_TEXTURE_SIZE),maxCubemapSize:r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),maxAttributes:r.getParameter(r.MAX_VERTEX_ATTRIBS),maxVertexUniforms:r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),maxVaryings:r.getParameter(r.MAX_VARYING_VECTORS),maxFragmentUniforms:r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),vertexTextures:u>0,maxSamples:r.getParameter(r.MAX_SAMPLES)}}function X_(r){let e=this,t=null,i=0,n=!1,s=!1,a=new zn,o=new Ge,l={value:null,needsUpdate:!1};function c(h,u,d,m){let f=h!==null?h.length:0,v=null;if(f!==0){if(v=l.value,m!==!0||v===null){let g=d+4*f,y=u.matrixWorldInverse;o.getNormalMatrix(y),(v===null||v.length<g)&&(v=new Float32Array(g));for(let x=0,b=d;x!==f;++x,b+=4)a.copy(h[x]).applyMatrix4(y,o),a.normal.toArray(v,b),v[b+3]=a.constant}l.value=v,l.needsUpdate=!0}return e.numPlanes=f,e.numIntersection=0,v}this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let d=h.length!==0||u||i!==0||n;return n=u,i=h.length,d},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,u){t=c(h,u,0)},this.setState=function(h,u,d){let m=h.clippingPlanes,f=h.clipIntersection,v=h.clipShadows,g=r.get(h);if(!n||m===null||m.length===0||s&&!v)s?c(null):function(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}();else{let y=s?0:i,x=4*y,b=g.clippingState||null;l.value=b,b=c(m,u,x,d);for(let S=0;S!==x;++S)b[S]=t[S];g.clippingState=b,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=y}}}function q_(r){let e=new WeakMap;function t(n,s){return s===Bc?n.mapping=bs:s===Vc&&(n.mapping=Ss),n}function i(n){let s=n.target;s.removeEventListener("dispose",i);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(n){if(n&&n.isTexture){let s=n.mapping;if(s===Bc||s===Vc){if(e.has(n))return t(e.get(n).texture,n.mapping);{let a=n.image;if(a&&a.height>0){let o=new yh(a.height);return o.fromEquirectangularTexture(r,n),e.set(n,o),n.addEventListener("dispose",i),t(o.texture,n.mapping)}return null}}}return n},dispose:function(){e=new WeakMap}}}var Is=class extends Ma{constructor(e=-1,t=1,i=1,n=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=n,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,n,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-e,a=i+e,o=n+t,l=n-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},fm=[.125,.215,.35,.446,.526,.582],ra=20,Mc=new Is,gm=new Ae,bc=null,Sc=0,wc=0,Tc=!1,Fr=(1+Math.sqrt(5))/2,ds=1/Fr,_m=[new T(-Fr,ds,0),new T(Fr,ds,0),new T(-ds,0,Fr),new T(ds,0,Fr),new T(0,Fr,-ds),new T(0,Fr,ds),new T(-1,1,-1),new T(1,1,-1),new T(-1,1,1),new T(1,1,1)],Xo=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,n=100){bc=this._renderer.getRenderTarget(),Sc=this._renderer.getActiveCubeFace(),wc=this._renderer.getActiveMipmapLevel(),Tc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,i,n,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ym(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(bc,Sc,wc),this._renderer.xr.enabled=Tc,e.scissorTest=!1,yo(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===bs||e.mapping===Ss?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),bc=this._renderer.getRenderTarget(),Sc=this._renderer.getActiveCubeFace(),wc=this._renderer.getActiveMipmapLevel(),Tc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Fi,minFilter:Fi,generateMipmaps:!1,type:Ua,format:fn,colorSpace:xi,depthBuffer:!1},n=vm(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=vm(e,t,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=function(a){let o=[],l=[],c=[],h=a,u=a-4+1+fm.length;for(let d=0;d<u;d++){let m=Math.pow(2,h);l.push(m);let f=1/m;d>a-4?f=fm[d-a+4-1]:d===0&&(f=0),c.push(f);let v=1/(m-2),g=-v,y=1+v,x=[g,g,y,g,y,y,g,g,y,y,g,y],b=6,S=6,P=3,C=2,O=1,F=new Float32Array(P*S*b),E=new Float32Array(C*S*b),R=new Float32Array(O*S*b);for(let Y=0;Y<b;Y++){let K=Y%3*2/3-1,ee=Y>2?0:-1,ne=[K,ee,0,K+2/3,ee,0,K+2/3,ee+1,0,K,ee,0,K+2/3,ee+1,0,K,ee+1,0];F.set(ne,P*S*Y),E.set(x,C*S*Y);let oe=[Y,Y,Y,Y,Y,Y];R.set(oe,O*S*Y)}let j=new et;j.setAttribute("position",new Qe(F,P)),j.setAttribute("uv",new Qe(E,C)),j.setAttribute("faceIndex",new Qe(R,O)),o.push(j),h>4&&h--}return{lodPlanes:o,sizeLods:l,sigmas:c}}(s)),this._blurMaterial=function(a,o,l){let c=new Float32Array(ra),h=new T(0,1,0);return new Yi({name:"SphericalGaussianBlur",defines:{n:ra,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/l,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:c},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:h}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}(s,e,t)}return n}_compileMaterial(e){let t=new ft(this._lodPlanes[0],e);this._renderer.compile(t,Mc)}_sceneToCubeUV(e,t,i,n){let s=new ti(90,1,t,i),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],l=this._renderer,c=l.autoClear,h=l.toneMapping;l.getClearColor(gm),l.toneMapping=0,l.autoClear=!1;let u=new yi({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),d=new ft(new hr,u),m=!1,f=e.background;f?f.isColor&&(u.color.copy(f),e.background=null,m=!0):(u.color.copy(gm),m=!0);for(let v=0;v<6;v++){let g=v%3;g===0?(s.up.set(0,a[v],0),s.lookAt(o[v],0,0)):g===1?(s.up.set(0,0,a[v]),s.lookAt(0,o[v],0)):(s.up.set(0,a[v],0),s.lookAt(0,0,o[v]));let y=this._cubeSize;yo(n,g*y,v>2?y:0,y,y),l.setRenderTarget(n),m&&l.render(d,s),l.render(e,s)}d.geometry.dispose(),d.material.dispose(),l.toneMapping=h,l.autoClear=c,e.background=f}_textureToCubeUV(e,t){let i=this._renderer,n=e.mapping===bs||e.mapping===Ss;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=xm()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ym());let s=n?this._cubemapMaterial:this._equirectMaterial,a=new ft(this._lodPlanes[0],s);s.uniforms.envMap.value=e;let o=this._cubeSize;yo(t,0,0,3*o,2*o),i.setRenderTarget(t),i.render(a,Mc)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let n=this._lodPlanes.length;for(let s=1;s<n;s++){let a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=_m[(n-s-1)%_m.length];this._blur(e,s-1,s,a,o)}t.autoClear=i}_blur(e,t,i,n,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,n,"latitudinal",s),this._halfBlur(a,e,i,i,n,"longitudinal",s)}_halfBlur(e,t,i,n,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=new ft(this._lodPlanes[n],c),u=c.uniforms,d=this._sizeLods[i]-1,m=isFinite(s)?Math.PI/(2*d):2*Math.PI/39,f=s/m,v=isFinite(s)?1+Math.floor(3*f):ra;v>ra&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${v} samples when the maximum is set to 20`);let g=[],y=0;for(let S=0;S<ra;++S){let P=S/f,C=Math.exp(-P*P/2);g.push(C),S===0?y+=C:S<v&&(y+=2*C)}for(let S=0;S<g.length;S++)g[S]=g[S]/y;u.envMap.value=e.texture,u.samples.value=v,u.weights.value=g,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);let{_lodMax:x}=this;u.dTheta.value=m,u.mipInt.value=x-i;let b=this._sizeLods[n];yo(t,3*b*(n>x-4?n-x+4:0),4*(this._cubeSize-b),3*b,2*b),l.setRenderTarget(t),l.render(h,Mc)}};function vm(r,e,t){let i=new Xn(r,e,t);return i.texture.mapping=Sl,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function yo(r,e,t,i,n){r.viewport.set(e,t,i,n),r.scissor.set(e,t,i,n)}function ym(){return new Yi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function xm(){return new Yi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:bu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function bu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Y_(r){let e=new WeakMap,t=null;function i(n){let s=n.target;s.removeEventListener("dispose",i);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(n){if(n&&n.isTexture){let s=n.mapping,a=s===Bc||s===Vc,o=s===bs||s===Ss;if(a||o){let l=e.get(n),c=l!==void 0?l.texture.pmremVersion:0;if(n.isRenderTargetTexture&&n.pmremVersion!==c)return t===null&&(t=new Xo(r)),l=a?t.fromEquirectangular(n,l):t.fromCubemap(n,l),l.texture.pmremVersion=n.pmremVersion,e.set(n,l),l.texture;if(l!==void 0)return l.texture;{let h=n.image;return a&&h&&h.height>0||o&&h&&function(u){let d=0,m=6;for(let f=0;f<m;f++)u[f]!==void 0&&d++;return d===m}(h)?(t===null&&(t=new Xo(r)),l=a?t.fromEquirectangular(n):t.fromCubemap(n),l.texture.pmremVersion=n.pmremVersion,e.set(n,l),n.addEventListener("dispose",i),l.texture):null}}}return n},dispose:function(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}}}function Z_(r){let e={};function t(i){if(e[i]!==void 0)return e[i];let n;switch(i){case"WEBGL_depth_texture":n=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=r.getExtension(i)}return e[i]=n,n}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let n=t(i);return n===null&&ha("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function $_(r,e,t,i){let n={},s=new WeakMap;function a(l){let c=l.target;c.index!==null&&e.remove(c.index);for(let u in c.attributes)e.remove(c.attributes[u]);for(let u in c.morphAttributes){let d=c.morphAttributes[u];for(let m=0,f=d.length;m<f;m++)e.remove(d[m])}c.removeEventListener("dispose",a),delete n[c.id];let h=s.get(c);h&&(e.remove(h),s.delete(c)),i.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,t.memory.geometries--}function o(l){let c=[],h=l.index,u=l.attributes.position,d=0;if(h!==null){let v=h.array;d=h.version;for(let g=0,y=v.length;g<y;g+=3){let x=v[g+0],b=v[g+1],S=v[g+2];c.push(x,b,b,S,S,x)}}else{if(u===void 0)return;{let v=u.array;d=u.version;for(let g=0,y=v.length/3-1;g<y;g+=3){let x=g+0,b=g+1,S=g+2;c.push(x,b,b,S,S,x)}}}let m=new(Ap(c)?Wo:Go)(c,1);m.version=d;let f=s.get(l);f&&e.remove(f),s.set(l,m)}return{get:function(l,c){return n[c.id]===!0||(c.addEventListener("dispose",a),n[c.id]=!0,t.memory.geometries++),c},update:function(l){let c=l.attributes;for(let u in c)e.update(c[u],r.ARRAY_BUFFER);let h=l.morphAttributes;for(let u in h){let d=h[u];for(let m=0,f=d.length;m<f;m++)e.update(d[m],r.ARRAY_BUFFER)}},getWireframeAttribute:function(l){let c=s.get(l);if(c){let h=l.index;h!==null&&c.version<h.version&&o(l)}else o(l);return s.get(l)}}}function K_(r,e,t){let i,n,s;function a(o,l,c){c!==0&&(r.drawElementsInstanced(i,l,n,o*s,c),t.update(l,i,c))}this.setMode=function(o){i=o},this.setIndex=function(o){n=o.type,s=o.bytesPerElement},this.render=function(o,l){r.drawElements(i,l,n,o*s),t.update(l,i,1)},this.renderInstances=a,this.renderMultiDraw=function(o,l,c){if(c===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,l,0,n,o,0,c);let h=0;for(let u=0;u<c;u++)h+=l[u];t.update(h,i,1)},this.renderMultiDrawInstances=function(o,l,c,h){if(c===0)return;let u=e.get("WEBGL_multi_draw");if(u===null)for(let d=0;d<o.length;d++)a(o[d]/s,l[d],h[d]);else{u.multiDrawElementsInstancedWEBGL(i,l,0,n,o,0,h,0,c);let d=0;for(let m=0;m<c;m++)d+=l[m]*h[m];t.update(d,i,1)}}}function J_(r){let e={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:e,programs:null,autoReset:!0,reset:function(){e.calls=0,e.triangles=0,e.points=0,e.lines=0},update:function(t,i,n){switch(e.calls++,i){case r.TRIANGLES:e.triangles+=n*(t/3);break;case r.LINES:e.lines+=n*(t/2);break;case r.LINE_STRIP:e.lines+=n*(t-1);break;case r.LINE_LOOP:e.lines+=n*t;break;case r.POINTS:e.points+=n*t;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",i)}}}}function Q_(r,e,t){let i=new WeakMap,n=new Tt;return{update:function(s,a,o){let l=s.morphTargetInfluences,c=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=c!==void 0?c.length:0,u=i.get(a);if(u===void 0||u.count!==h){let F=function(){C.dispose(),i.delete(a),a.removeEventListener("dispose",F)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,f=a.morphAttributes.color!==void 0,v=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],x=0;d===!0&&(x=1),m===!0&&(x=2),f===!0&&(x=3);let b=a.attributes.position.count*x,S=1;b>e.maxTextureSize&&(S=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let P=new Float32Array(b*S*4*h),C=new Ho(P,b,S,h);C.type=pn,C.needsUpdate=!0;let O=4*x;for(let E=0;E<h;E++){let R=v[E],j=g[E],Y=y[E],K=b*S*4*E;for(let ee=0;ee<R.count;ee++){let ne=ee*O;d===!0&&(n.fromBufferAttribute(R,ee),P[K+ne+0]=n.x,P[K+ne+1]=n.y,P[K+ne+2]=n.z,P[K+ne+3]=0),m===!0&&(n.fromBufferAttribute(j,ee),P[K+ne+4]=n.x,P[K+ne+5]=n.y,P[K+ne+6]=n.z,P[K+ne+7]=0),f===!0&&(n.fromBufferAttribute(Y,ee),P[K+ne+8]=n.x,P[K+ne+9]=n.y,P[K+ne+10]=n.z,P[K+ne+11]=Y.itemSize===4?n.w:1)}}u={count:h,texture:C,size:new pe(b,S)},i.set(a,u),a.addEventListener("dispose",F)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)o.getUniforms().setValue(r,"morphTexture",s.morphTexture,t);else{let d=0;for(let f=0;f<l.length;f++)d+=l[f];let m=a.morphTargetsRelative?1:1-d;o.getUniforms().setValue(r,"morphTargetBaseInfluence",m),o.getUniforms().setValue(r,"morphTargetInfluences",l)}o.getUniforms().setValue(r,"morphTargetsTexture",u.texture,t),o.getUniforms().setValue(r,"morphTargetsTextureSize",u.size)}}}function e0(r,e,t,i){let n=new WeakMap;function s(a){let o=a.target;o.removeEventListener("dispose",s),t.remove(o.instanceMatrix),o.instanceColor!==null&&t.remove(o.instanceColor)}return{update:function(a){let o=i.render.frame,l=a.geometry,c=e.get(a,l);if(n.get(c)!==o&&(e.update(c),n.set(c,o)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),n.get(a)!==o&&(t.update(a.instanceMatrix,r.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,r.ARRAY_BUFFER),n.set(a,o))),a.isSkinnedMesh){let h=a.skeleton;n.get(h)!==o&&(h.update(),n.set(h,o))}return c},dispose:function(){n=new WeakMap}}}var qo=class extends li{constructor(e,t,i,n,s,a,o,l,c,h=1026){if(h!==va&&h!==Ts)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===va&&(i=zr),i===void 0&&h===Ts&&(i=ws),super(null,n,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Ci,this.minFilter=l!==void 0?l:Ci,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Lp=new li,Mm=new qo(1,1),Ip=new Ho,Np=new _h,kp=new jo,bm=[],Sm=[],wm=new Float32Array(16),Tm=new Float32Array(9),Em=new Float32Array(4);function ks(r,e,t){let i=r[0];if(i<=0||i>0)return r;let n=e*t,s=bm[n];if(s===void 0&&(s=new Float32Array(n),bm[n]=s),e!==0){i.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function ni(r,e){if(r.length!==e.length)return!1;for(let t=0,i=r.length;t<i;t++)if(r[t]!==e[t])return!1;return!0}function ri(r,e){for(let t=0,i=e.length;t<i;t++)r[t]=e[t]}function El(r,e){let t=Sm[e];t===void 0&&(t=new Int32Array(e),Sm[e]=t);for(let i=0;i!==e;++i)t[i]=r.allocateTextureUnit();return t}function t0(r,e){let t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function i0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ni(t,e))return;r.uniform2fv(this.addr,e),ri(t,e)}}function n0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)t[0]===e.r&&t[1]===e.g&&t[2]===e.b||(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ni(t,e))return;r.uniform3fv(this.addr,e),ri(t,e)}}function r0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ni(t,e))return;r.uniform4fv(this.addr,e),ri(t,e)}}function s0(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(ni(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),ri(t,e)}else{if(ni(t,i))return;Em.set(i),r.uniformMatrix2fv(this.addr,!1,Em),ri(t,i)}}function a0(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(ni(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),ri(t,e)}else{if(ni(t,i))return;Tm.set(i),r.uniformMatrix3fv(this.addr,!1,Tm),ri(t,i)}}function o0(r,e){let t=this.cache,i=e.elements;if(i===void 0){if(ni(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),ri(t,e)}else{if(ni(t,i))return;wm.set(i),r.uniformMatrix4fv(this.addr,!1,wm),ri(t,i)}}function l0(r,e){let t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function c0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ni(t,e))return;r.uniform2iv(this.addr,e),ri(t,e)}}function h0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ni(t,e))return;r.uniform3iv(this.addr,e),ri(t,e)}}function u0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ni(t,e))return;r.uniform4iv(this.addr,e),ri(t,e)}}function d0(r,e){let t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function m0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ni(t,e))return;r.uniform2uiv(this.addr,e),ri(t,e)}}function p0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ni(t,e))return;r.uniform3uiv(this.addr,e),ri(t,e)}}function f0(r,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ni(t,e))return;r.uniform4uiv(this.addr,e),ri(t,e)}}function g0(r,e,t){let i=this.cache,n=t.allocateTextureUnit(),s;i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),this.type===r.SAMPLER_2D_SHADOW?(Mm.compareFunction=515,s=Mm):s=Lp,t.setTexture2D(e||s,n)}function _0(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTexture3D(e||Np,n)}function v0(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTextureCube(e||kp,n)}function y0(r,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),t.setTexture2DArray(e||Ip,n)}function x0(r,e){r.uniform1fv(this.addr,e)}function M0(r,e){let t=ks(e,this.size,2);r.uniform2fv(this.addr,t)}function b0(r,e){let t=ks(e,this.size,3);r.uniform3fv(this.addr,t)}function S0(r,e){let t=ks(e,this.size,4);r.uniform4fv(this.addr,t)}function w0(r,e){let t=ks(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function T0(r,e){let t=ks(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function E0(r,e){let t=ks(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function A0(r,e){r.uniform1iv(this.addr,e)}function R0(r,e){r.uniform2iv(this.addr,e)}function C0(r,e){r.uniform3iv(this.addr,e)}function P0(r,e){r.uniform4iv(this.addr,e)}function L0(r,e){r.uniform1uiv(this.addr,e)}function I0(r,e){r.uniform2uiv(this.addr,e)}function N0(r,e){r.uniform3uiv(this.addr,e)}function k0(r,e){r.uniform4uiv(this.addr,e)}function U0(r,e,t){let i=this.cache,n=e.length,s=El(t,n);ni(i,s)||(r.uniform1iv(this.addr,s),ri(i,s));for(let a=0;a!==n;++a)t.setTexture2D(e[a]||Lp,s[a])}function O0(r,e,t){let i=this.cache,n=e.length,s=El(t,n);ni(i,s)||(r.uniform1iv(this.addr,s),ri(i,s));for(let a=0;a!==n;++a)t.setTexture3D(e[a]||Np,s[a])}function D0(r,e,t){let i=this.cache,n=e.length,s=El(t,n);ni(i,s)||(r.uniform1iv(this.addr,s),ri(i,s));for(let a=0;a!==n;++a)t.setTextureCube(e[a]||kp,s[a])}function F0(r,e,t){let i=this.cache,n=e.length,s=El(t,n);ni(i,s)||(r.uniform1iv(this.addr,s),ri(i,s));for(let a=0;a!==n;++a)t.setTexture2DArray(e[a]||Ip,s[a])}var xh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=function(n){switch(n){case 5126:return t0;case 35664:return i0;case 35665:return n0;case 35666:return r0;case 35674:return s0;case 35675:return a0;case 35676:return o0;case 5124:case 35670:return l0;case 35667:case 35671:return c0;case 35668:case 35672:return h0;case 35669:case 35673:return u0;case 5125:return d0;case 36294:return m0;case 36295:return p0;case 36296:return f0;case 35678:case 36198:case 36298:case 36306:case 35682:return g0;case 35679:case 36299:case 36307:return _0;case 35680:case 36300:case 36308:case 36293:return v0;case 36289:case 36303:case 36311:case 36292:return y0}}(t.type)}},Mh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(n){switch(n){case 5126:return x0;case 35664:return M0;case 35665:return b0;case 35666:return S0;case 35674:return w0;case 35675:return T0;case 35676:return E0;case 5124:case 35670:return A0;case 35667:case 35671:return R0;case 35668:case 35672:return C0;case 35669:case 35673:return P0;case 5125:return L0;case 36294:return I0;case 36295:return N0;case 36296:return k0;case 35678:case 36198:case 36298:case 36306:case 35682:return U0;case 35679:case 36299:case 36307:return O0;case 35680:case 36300:case 36308:case 36293:return D0;case 36289:case 36303:case 36311:case 36292:return F0}}(t.type)}},bh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let n=this.seq;for(let s=0,a=n.length;s!==a;++s){let o=n[s];o.setValue(e,t[o.id],i)}}},Ec=/(\w+)(\])?(\[|\.)?/g;function Am(r,e){r.seq.push(e),r.map[e.id]=e}function B0(r,e,t){let i=r.name,n=i.length;for(Ec.lastIndex=0;;){let s=Ec.exec(i),a=Ec.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o|=0),c===void 0||c==="["&&a+2===n){Am(t,c===void 0?new xh(o,r,e):new Mh(o,r,e));break}{let h=t.map[o];h===void 0&&(h=new bh(o),Am(t,h)),t=h}}}var Ms=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){let s=e.getActiveUniform(t,n);B0(s,e.getUniformLocation(t,s.name),this)}}setValue(e,t,i,n){let s=this.map[t];s!==void 0&&s.setValue(e,i,n)}setOptional(e,t,i){let n=t[i];n!==void 0&&this.setValue(e,i,n)}static upload(e,t,i,n){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,n)}}static seqWithValue(e,t){let i=[];for(let n=0,s=e.length;n!==s;++n){let a=e[n];a.id in t&&i.push(a)}return i}};function Rm(r,e,t){let i=r.createShader(e);return r.shaderSource(i,t),r.compileShader(i),i}var V0=0,Cm=new Ge;function Pm(r,e,t){let i=r.getShaderParameter(e,r.COMPILE_STATUS),n=r.getShaderInfoLog(e).trim();if(i&&n==="")return"";let s=/ERROR: 0:(\d+)/.exec(n);if(s){let a=parseInt(s[1]);return t.toUpperCase()+`

`+n+`

`+function(o,l){let c=o.split(`
`),h=[],u=Math.max(l-6,0),d=Math.min(l+6,c.length);for(let m=u;m<d;m++){let f=m+1;h.push(`${f===l?">":" "} ${f}: ${c[m]}`)}return h.join(`
`)}(r.getShaderSource(e),a)}return n}function z0(r,e){let t=function(i){pt._getMatrix(Cm,pt.workingColorSpace,i);let n=`mat3( ${Cm.elements.map(s=>s.toFixed(4))} )`;switch(pt.getTransfer(i)){case Tl:return[n,"LinearTransferOETF"];case Lt:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[n,"LinearTransferOETF"]}}(e);return[`vec4 ${r}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function H0(r,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var xo=new T;function G0(){return pt.getLuminanceCoefficients(xo),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${xo.x.toFixed(4)}, ${xo.y.toFixed(4)}, ${xo.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sa(r){return r!==""}function Lm(r,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Im(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var W0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Sh(r){return r.replace(W0,X0)}var j0=new Map;function X0(r,e){let t=at[e];if(t===void 0){let i=j0.get(e);if(i===void 0)throw new Error("Can not resolve #include <"+e+">");t=at[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i)}return Sh(t)}var q0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nm(r){return r.replace(q0,Y0)}function Y0(r,e,t,i){let n="";for(let s=parseInt(e);s<parseInt(t);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function km(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Z0(r,e,t,i){let n=r.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=function(j){let Y="SHADOWMAP_TYPE_BASIC";return j.shadowMapType===1?Y="SHADOWMAP_TYPE_PCF":j.shadowMapType===2?Y="SHADOWMAP_TYPE_PCF_SOFT":j.shadowMapType===3&&(Y="SHADOWMAP_TYPE_VSM"),Y}(t),c=function(j){let Y="ENVMAP_TYPE_CUBE";if(j.envMap)switch(j.envMapMode){case bs:case Ss:Y="ENVMAP_TYPE_CUBE";break;case Sl:Y="ENVMAP_TYPE_CUBE_UV"}return Y}(t),h=function(j){let Y="ENVMAP_MODE_REFLECTION";return j.envMap&&j.envMapMode===Ss&&(Y="ENVMAP_MODE_REFRACTION"),Y}(t),u=function(j){let Y="ENVMAP_BLENDING_NONE";if(j.envMap)switch(j.combine){case 0:Y="ENVMAP_BLENDING_MULTIPLY";break;case 1:Y="ENVMAP_BLENDING_MIX";break;case 2:Y="ENVMAP_BLENDING_ADD"}return Y}(t),d=function(j){let Y=j.envMapCubeUVHeight;if(Y===null)return null;let K=Math.log2(Y)-2,ee=1/Y;return{texelWidth:1/(3*Math.max(Math.pow(2,K),112)),texelHeight:ee,maxMip:K}}(t),m=function(j){return[j.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",j.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(sa).join(`
`)}(t),f=function(j){let Y=[];for(let K in j){let ee=j[K];ee!==!1&&Y.push("#define "+K+" "+ee)}return Y.join(`
`)}(s),v=n.createProgram(),g,y,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(sa).join(`
`),g.length>0&&(g+=`
`),y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(sa).join(`
`),y.length>0&&(y+=`
`)):(g=[km(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(sa).join(`
`),y=[km(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?at.tonemapping_pars_fragment:"",t.toneMapping!==0?H0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,z0("linearToOutputTexel",t.outputColorSpace),G0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(sa).join(`
`)),a=Sh(a),a=Lm(a,t),a=Im(a,t),o=Sh(o),o=Lm(o,t),o=Im(o,t),a=Nm(a),o=Nm(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,y=["#define varying in",t.glslVersion===qd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===qd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);let b=x+g+a,S=x+y+o,P=Rm(n,n.VERTEX_SHADER,b),C=Rm(n,n.FRAGMENT_SHADER,S);function O(j){if(r.debug.checkShaderErrors){let Y=n.getProgramInfoLog(v).trim(),K=n.getShaderInfoLog(P).trim(),ee=n.getShaderInfoLog(C).trim(),ne=!0,oe=!0;if(n.getProgramParameter(v,n.LINK_STATUS)===!1)if(ne=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(n,v,P,C);else{let fe=Pm(n,P,"vertex"),me=Pm(n,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(v,n.VALIDATE_STATUS)+`

Material Name: `+j.name+`
Material Type: `+j.type+`

Program Info Log: `+Y+`
`+fe+`
`+me)}else Y!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Y):K!==""&&ee!==""||(oe=!1);oe&&(j.diagnostics={runnable:ne,programLog:Y,vertexShader:{log:K,prefix:g},fragmentShader:{log:ee,prefix:y}})}n.deleteShader(P),n.deleteShader(C),F=new Ms(n,v),E=function(Y,K){let ee={},ne=Y.getProgramParameter(K,Y.ACTIVE_ATTRIBUTES);for(let oe=0;oe<ne;oe++){let fe=Y.getActiveAttrib(K,oe),me=fe.name,Se=1;fe.type===Y.FLOAT_MAT2&&(Se=2),fe.type===Y.FLOAT_MAT3&&(Se=3),fe.type===Y.FLOAT_MAT4&&(Se=4),ee[me]={type:fe.type,location:Y.getAttribLocation(K,me),locationSize:Se}}return ee}(n,v)}let F,E;n.attachShader(v,P),n.attachShader(v,C),t.index0AttributeName!==void 0?n.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&n.bindAttribLocation(v,0,"position"),n.linkProgram(v),this.getUniforms=function(){return F===void 0&&O(this),F},this.getAttributes=function(){return E===void 0&&O(this),E};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=n.getProgramParameter(v,37297)),R},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=V0++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=P,this.fragmentShader=C,this}var $0=0,wh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,n=this._getShaderStage(t),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(n)===!1&&(a.add(n),n.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Th(e),t.set(e,i)),i}},Th=class{constructor(e){this.id=$0++,this.code=e,this.usedTimes=0}};function K0(r,e,t,i,n,s,a){let o=new xa,l=new wh,c=new Set,h=[],u=n.logarithmicDepthBuffer,d=n.vertexTextures,m=n.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(g){return c.add(g),g===0?"uv":`uv${g}`}return{getParameters:function(g,y,x,b,S){let P=b.fog,C=S.geometry,O=g.isMeshStandardMaterial?b.environment:null,F=(g.isMeshStandardMaterial?t:e).get(g.envMap||O),E=F&&F.mapping===Sl?F.image.height:null,R=f[g.type];g.precision!==null&&(m=n.getMaxPrecision(g.precision),m!==g.precision&&console.warn("THREE.WebGLProgram.getParameters:",g.precision,"not supported, using",m,"instead."));let j=C.morphAttributes.position||C.morphAttributes.normal||C.morphAttributes.color,Y=j!==void 0?j.length:0,K,ee,ne,oe,fe=0;if(C.morphAttributes.position!==void 0&&(fe=1),C.morphAttributes.normal!==void 0&&(fe=2),C.morphAttributes.color!==void 0&&(fe=3),R){let Ii=bn[R];K=Ii.vertexShader,ee=Ii.fragmentShader}else K=g.vertexShader,ee=g.fragmentShader,l.update(g),ne=l.getVertexShaderID(g),oe=l.getFragmentShaderID(g);let me=r.getRenderTarget(),Se=r.state.buffers.depth.getReversed(),Be=S.isInstancedMesh===!0,re=S.isBatchedMesh===!0,_e=!!g.map,Ie=!!g.matcap,Ne=!!F,Ee=!!g.aoMap,U=!!g.lightMap,N=!!g.bumpMap,W=!!g.normalMap,G=!!g.displacementMap,B=!!g.emissiveMap,H=!!g.metalnessMap,L=!!g.roughnessMap,z=g.anisotropy>0,q=g.clearcoat>0,de=g.dispersion>0,X=g.iridescence>0,ce=g.sheen>0,he=g.transmission>0,ue=z&&!!g.anisotropyMap,we=q&&!!g.clearcoatMap,Ce=q&&!!g.clearcoatNormalMap,De=q&&!!g.clearcoatRoughnessMap,qe=X&&!!g.iridescenceMap,st=X&&!!g.iridescenceThicknessMap,it=ce&&!!g.sheenColorMap,Fe=ce&&!!g.sheenRoughnessMap,nt=!!g.specularMap,$e=!!g.specularColorMap,wt=!!g.specularIntensityMap,ve=he&&!!g.transmissionMap,tt=he&&!!g.thicknessMap,gt=!!g.gradientMap,Li=!!g.alphaMap,sn=g.alphaTest>0,mi=!!g.alphaHash,pi=!!g.extensions,an=0;g.toneMapped&&(me!==null&&me.isXRRenderTarget!==!0||(an=r.toneMapping));let Z={shaderID:R,shaderType:g.type,shaderName:g.name,vertexShader:K,fragmentShader:ee,defines:g.defines,customVertexShaderID:ne,customFragmentShaderID:oe,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:m,batching:re,batchingColor:re&&S._colorsTexture!==null,instancing:Be,instancingColor:Be&&S.instanceColor!==null,instancingMorph:Be&&S.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:me===null?r.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:xi,alphaToCoverage:!!g.alphaToCoverage,map:_e,matcap:Ie,envMap:Ne,envMapMode:Ne&&F.mapping,envMapCubeUVHeight:E,aoMap:Ee,lightMap:U,bumpMap:N,normalMap:W,displacementMap:d&&G,emissiveMap:B,normalMapObjectSpace:W&&g.normalMapType===1,normalMapTangentSpace:W&&g.normalMapType===0,metalnessMap:H,roughnessMap:L,anisotropy:z,anisotropyMap:ue,clearcoat:q,clearcoatMap:we,clearcoatNormalMap:Ce,clearcoatRoughnessMap:De,dispersion:de,iridescence:X,iridescenceMap:qe,iridescenceThicknessMap:st,sheen:ce,sheenColorMap:it,sheenRoughnessMap:Fe,specularMap:nt,specularColorMap:$e,specularIntensityMap:wt,transmission:he,transmissionMap:ve,thicknessMap:tt,gradientMap:gt,opaque:g.transparent===!1&&g.blending===1&&g.alphaToCoverage===!1,alphaMap:Li,alphaTest:sn,alphaHash:mi,combine:g.combine,mapUv:_e&&v(g.map.channel),aoMapUv:Ee&&v(g.aoMap.channel),lightMapUv:U&&v(g.lightMap.channel),bumpMapUv:N&&v(g.bumpMap.channel),normalMapUv:W&&v(g.normalMap.channel),displacementMapUv:G&&v(g.displacementMap.channel),emissiveMapUv:B&&v(g.emissiveMap.channel),metalnessMapUv:H&&v(g.metalnessMap.channel),roughnessMapUv:L&&v(g.roughnessMap.channel),anisotropyMapUv:ue&&v(g.anisotropyMap.channel),clearcoatMapUv:we&&v(g.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&v(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:De&&v(g.clearcoatRoughnessMap.channel),iridescenceMapUv:qe&&v(g.iridescenceMap.channel),iridescenceThicknessMapUv:st&&v(g.iridescenceThicknessMap.channel),sheenColorMapUv:it&&v(g.sheenColorMap.channel),sheenRoughnessMapUv:Fe&&v(g.sheenRoughnessMap.channel),specularMapUv:nt&&v(g.specularMap.channel),specularColorMapUv:$e&&v(g.specularColorMap.channel),specularIntensityMapUv:wt&&v(g.specularIntensityMap.channel),transmissionMapUv:ve&&v(g.transmissionMap.channel),thicknessMapUv:tt&&v(g.thicknessMap.channel),alphaMapUv:Li&&v(g.alphaMap.channel),vertexTangents:!!C.attributes.tangent&&(W||z),vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!C.attributes.color&&C.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!C.attributes.uv&&(_e||Li),fog:!!P,useFog:g.fog===!0,fogExp2:!!P&&P.isFogExp2,flatShading:g.flatShading===!0,sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Se,skinning:S.isSkinnedMesh===!0,morphTargets:C.morphAttributes.position!==void 0,morphNormals:C.morphAttributes.normal!==void 0,morphColors:C.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:fe,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:g.dithering,shadowMapEnabled:r.shadowMap.enabled&&x.length>0,shadowMapType:r.shadowMap.type,toneMapping:an,decodeVideoTexture:_e&&g.map.isVideoTexture===!0&&pt.getTransfer(g.map.colorSpace)===Lt,decodeVideoTextureEmissive:B&&g.emissiveMap.isVideoTexture===!0&&pt.getTransfer(g.emissiveMap.colorSpace)===Lt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===2,flipSided:g.side===1,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:pi&&g.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(pi&&g.extensions.multiDraw===!0||re)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Z.vertexUv1s=c.has(1),Z.vertexUv2s=c.has(2),Z.vertexUv3s=c.has(3),c.clear(),Z},getProgramCacheKey:function(g){let y=[];if(g.shaderID?y.push(g.shaderID):(y.push(g.customVertexShaderID),y.push(g.customFragmentShaderID)),g.defines!==void 0)for(let x in g.defines)y.push(x),y.push(g.defines[x]);return g.isRawShaderMaterial===!1&&(function(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapCubeUVHeight),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.morphAttributeCount),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}(y,g),function(x,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),x.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),x.push(o.mask)}(y,g),y.push(r.outputColorSpace)),y.push(g.customProgramCacheKey),y.join()},getUniforms:function(g){let y=f[g.type],x;if(y){let b=bn[y];x=Mu.clone(b.uniforms)}else x=g.uniforms;return x},acquireProgram:function(g,y){let x;for(let b=0,S=h.length;b<S;b++){let P=h[b];if(P.cacheKey===y){x=P,++x.usedTimes;break}}return x===void 0&&(x=new Z0(r,y,g,s),h.push(x)),x},releaseProgram:function(g){if(--g.usedTimes==0){let y=h.indexOf(g);h[y]=h[h.length-1],h.pop(),g.destroy()}},releaseShaderCache:function(g){l.remove(g)},programs:h,dispose:function(){l.dispose()}}}function J0(){let r=new WeakMap;return{has:function(e){return r.has(e)},get:function(e){let t=r.get(e);return t===void 0&&(t={},r.set(e,t)),t},remove:function(e){r.delete(e)},update:function(e,t,i){r.get(e)[t]=i},dispose:function(){r=new WeakMap}}}function Q0(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Um(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Om(){let r=[],e=0,t=[],i=[],n=[];function s(a,o,l,c,h,u){let d=r[e];return d===void 0?(d={id:a.id,object:a,geometry:o,material:l,groupOrder:c,renderOrder:a.renderOrder,z:h,group:u},r[e]=d):(d.id=a.id,d.object=a,d.geometry=o,d.material=l,d.groupOrder=c,d.renderOrder=a.renderOrder,d.z=h,d.group=u),e++,d}return{opaque:t,transmissive:i,transparent:n,init:function(){e=0,t.length=0,i.length=0,n.length=0},push:function(a,o,l,c,h,u){let d=s(a,o,l,c,h,u);l.transmission>0?i.push(d):l.transparent===!0?n.push(d):t.push(d)},unshift:function(a,o,l,c,h,u){let d=s(a,o,l,c,h,u);l.transmission>0?i.unshift(d):l.transparent===!0?n.unshift(d):t.unshift(d)},finish:function(){for(let a=e,o=r.length;a<o;a++){let l=r[a];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}},sort:function(a,o){t.length>1&&t.sort(a||Q0),i.length>1&&i.sort(o||Um),n.length>1&&n.sort(o||Um)}}}function ev(){let r=new WeakMap;return{get:function(e,t){let i=r.get(e),n;return i===void 0?(n=new Om,r.set(e,[n])):t>=i.length?(n=new Om,i.push(n)):n=i[t],n},dispose:function(){r=new WeakMap}}}function tv(){let r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new T,color:new Ae};break;case"SpotLight":t={position:new T,direction:new T,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new T,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new T,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new T,halfWidth:new T,halfHeight:new T}}return r[e.id]=t,t}}}var iv=0;function nv(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function rv(r){let e=new tv,t=function(){let o={};return{get:function(l){if(o[l.id]!==void 0)return o[l.id];let c;switch(l.type){case"DirectionalLight":case"SpotLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pe};break;case"PointLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pe,shadowCameraNear:1,shadowCameraFar:1e3}}return o[l.id]=c,c}}}(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let o=0;o<9;o++)i.probe.push(new T);let n=new T,s=new Pe,a=new Pe;return{setup:function(o){let l=0,c=0,h=0;for(let O=0;O<9;O++)i.probe[O].set(0,0,0);let u=0,d=0,m=0,f=0,v=0,g=0,y=0,x=0,b=0,S=0,P=0;o.sort(nv);for(let O=0,F=o.length;O<F;O++){let E=o[O],R=E.color,j=E.intensity,Y=E.distance,K=E.shadow&&E.shadow.map?E.shadow.map.texture:null;if(E.isAmbientLight)l+=R.r*j,c+=R.g*j,h+=R.b*j;else if(E.isLightProbe){for(let ee=0;ee<9;ee++)i.probe[ee].addScaledVector(E.sh.coefficients[ee],j);P++}else if(E.isDirectionalLight){let ee=e.get(E);if(ee.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){let ne=E.shadow,oe=t.get(E);oe.shadowIntensity=ne.intensity,oe.shadowBias=ne.bias,oe.shadowNormalBias=ne.normalBias,oe.shadowRadius=ne.radius,oe.shadowMapSize=ne.mapSize,i.directionalShadow[u]=oe,i.directionalShadowMap[u]=K,i.directionalShadowMatrix[u]=E.shadow.matrix,g++}i.directional[u]=ee,u++}else if(E.isSpotLight){let ee=e.get(E);ee.position.setFromMatrixPosition(E.matrixWorld),ee.color.copy(R).multiplyScalar(j),ee.distance=Y,ee.coneCos=Math.cos(E.angle),ee.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),ee.decay=E.decay,i.spot[m]=ee;let ne=E.shadow;if(E.map&&(i.spotLightMap[b]=E.map,b++,ne.updateMatrices(E),E.castShadow&&S++),i.spotLightMatrix[m]=ne.matrix,E.castShadow){let oe=t.get(E);oe.shadowIntensity=ne.intensity,oe.shadowBias=ne.bias,oe.shadowNormalBias=ne.normalBias,oe.shadowRadius=ne.radius,oe.shadowMapSize=ne.mapSize,i.spotShadow[m]=oe,i.spotShadowMap[m]=K,x++}m++}else if(E.isRectAreaLight){let ee=e.get(E);ee.color.copy(R).multiplyScalar(j),ee.halfWidth.set(.5*E.width,0,0),ee.halfHeight.set(0,.5*E.height,0),i.rectArea[f]=ee,f++}else if(E.isPointLight){let ee=e.get(E);if(ee.color.copy(E.color).multiplyScalar(E.intensity),ee.distance=E.distance,ee.decay=E.decay,E.castShadow){let ne=E.shadow,oe=t.get(E);oe.shadowIntensity=ne.intensity,oe.shadowBias=ne.bias,oe.shadowNormalBias=ne.normalBias,oe.shadowRadius=ne.radius,oe.shadowMapSize=ne.mapSize,oe.shadowCameraNear=ne.camera.near,oe.shadowCameraFar=ne.camera.far,i.pointShadow[d]=oe,i.pointShadowMap[d]=K,i.pointShadowMatrix[d]=E.shadow.matrix,y++}i.point[d]=ee,d++}else if(E.isHemisphereLight){let ee=e.get(E);ee.skyColor.copy(E.color).multiplyScalar(j),ee.groundColor.copy(E.groundColor).multiplyScalar(j),i.hemi[v]=ee,v++}}f>0&&(r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Te.LTC_FLOAT_1,i.rectAreaLTC2=Te.LTC_FLOAT_2):(i.rectAreaLTC1=Te.LTC_HALF_1,i.rectAreaLTC2=Te.LTC_HALF_2)),i.ambient[0]=l,i.ambient[1]=c,i.ambient[2]=h;let C=i.hash;C.directionalLength===u&&C.pointLength===d&&C.spotLength===m&&C.rectAreaLength===f&&C.hemiLength===v&&C.numDirectionalShadows===g&&C.numPointShadows===y&&C.numSpotShadows===x&&C.numSpotMaps===b&&C.numLightProbes===P||(i.directional.length=u,i.spot.length=m,i.rectArea.length=f,i.point.length=d,i.hemi.length=v,i.directionalShadow.length=g,i.directionalShadowMap.length=g,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=g,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=x+b-S,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=P,C.directionalLength=u,C.pointLength=d,C.spotLength=m,C.rectAreaLength=f,C.hemiLength=v,C.numDirectionalShadows=g,C.numPointShadows=y,C.numSpotShadows=x,C.numSpotMaps=b,C.numLightProbes=P,i.version=iv++)},setupView:function(o,l){let c=0,h=0,u=0,d=0,m=0,f=l.matrixWorldInverse;for(let v=0,g=o.length;v<g;v++){let y=o[v];if(y.isDirectionalLight){let x=i.directional[c];x.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(f),c++}else if(y.isSpotLight){let x=i.spot[u];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(f),x.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(f),u++}else if(y.isRectAreaLight){let x=i.rectArea[d];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(f),a.identity(),s.copy(y.matrixWorld),s.premultiply(f),a.extractRotation(s),x.halfWidth.set(.5*y.width,0,0),x.halfHeight.set(0,.5*y.height,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),d++}else if(y.isPointLight){let x=i.point[h];x.position.setFromMatrixPosition(y.matrixWorld),x.position.applyMatrix4(f),h++}else if(y.isHemisphereLight){let x=i.hemi[m];x.direction.setFromMatrixPosition(y.matrixWorld),x.direction.transformDirection(f),m++}}},state:i}}function Dm(r){let e=new rv(r),t=[],i=[],n={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:function(s){n.camera=s,t.length=0,i.length=0},state:n,setupLights:function(){e.setup(t)},setupLightsView:function(s){e.setupView(t,s)},pushLight:function(s){t.push(s)},pushShadow:function(s){i.push(s)}}}function sv(r){let e=new WeakMap;return{get:function(t,i=0){let n=e.get(t),s;return n===void 0?(s=new Dm(r),e.set(t,[s])):i>=n.length?(s=new Dm(r),n.push(s)):s=n[i],s},dispose:function(){e=new WeakMap}}}var Eh=class extends wi{static get type(){return"MeshDepthMaterial"}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ah=class extends wi{static get type(){return"MeshDistanceMaterial"}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function av(r,e,t){let i=new Ls,n=new pe,s=new pe,a=new Tt,o=new Eh({depthPacking:3201}),l=new Ah,c={},h=t.maxTextureSize,u={[hu]:1,[uu]:0,[Ji]:2},d=new Yi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pe},radius:{value:4}},vertexShader:`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fragmentShader:`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`}),m=d.clone();m.defines.HORIZONTAL_PASS=1;let f=new et;f.setAttribute("position",new Qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ft(f,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let y=this.type;function x(C,O){let F=e.update(v);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,m.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,m.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Xn(n.x,n.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,r.setRenderTarget(C.mapPass),r.clear(),r.renderBufferDirect(O,null,F,d,v,null),m.uniforms.shadow_pass.value=C.mapPass.texture,m.uniforms.resolution.value=C.mapSize,m.uniforms.radius.value=C.radius,r.setRenderTarget(C.map),r.clear(),r.renderBufferDirect(O,null,F,m,v,null)}function b(C,O,F,E){let R=null,j=F.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(j!==void 0)R=j;else if(R=F.isPointLight===!0?l:o,r.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0){let Y=R.uuid,K=O.uuid,ee=c[Y];ee===void 0&&(ee={},c[Y]=ee);let ne=ee[K];ne===void 0&&(ne=R.clone(),ee[K]=ne,O.addEventListener("dispose",P)),R=ne}return R.visible=O.visible,R.wireframe=O.wireframe,R.side=E===3?O.shadowSide!==null?O.shadowSide:O.side:O.shadowSide!==null?O.shadowSide:u[O.side],R.alphaMap=O.alphaMap,R.alphaTest=O.alphaTest,R.map=O.map,R.clipShadows=O.clipShadows,R.clippingPlanes=O.clippingPlanes,R.clipIntersection=O.clipIntersection,R.displacementMap=O.displacementMap,R.displacementScale=O.displacementScale,R.displacementBias=O.displacementBias,R.wireframeLinewidth=O.wireframeLinewidth,R.linewidth=O.linewidth,F.isPointLight===!0&&R.isMeshDistanceMaterial===!0&&(r.properties.get(R).light=F),R}function S(C,O,F,E,R){if(C.visible===!1)return;if(C.layers.test(O.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&R===3)&&(!C.frustumCulled||i.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,C.matrixWorld);let Y=e.update(C),K=C.material;if(Array.isArray(K)){let ee=Y.groups;for(let ne=0,oe=ee.length;ne<oe;ne++){let fe=ee[ne],me=K[fe.materialIndex];if(me&&me.visible){let Se=b(C,me,E,R);C.onBeforeShadow(r,C,O,F,Y,Se,fe),r.renderBufferDirect(F,null,Y,Se,C,fe),C.onAfterShadow(r,C,O,F,Y,Se,fe)}}}else if(K.visible){let ee=b(C,K,E,R);C.onBeforeShadow(r,C,O,F,Y,ee,null),r.renderBufferDirect(F,null,Y,ee,C,null),C.onAfterShadow(r,C,O,F,Y,ee,null)}}let j=C.children;for(let Y=0,K=j.length;Y<K;Y++)S(j[Y],O,F,E,R)}function P(C){C.target.removeEventListener("dispose",P);for(let O in c){let F=c[O],E=C.target.uuid;E in F&&(F[E].dispose(),delete F[E])}}this.render=function(C,O,F){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;let E=r.getRenderTarget(),R=r.getActiveCubeFace(),j=r.getActiveMipmapLevel(),Y=r.state;Y.setBlending(0),Y.buffers.color.setClear(1,1,1,1),Y.buffers.depth.setTest(!0),Y.setScissorTest(!1);let K=y!==3&&this.type===3,ee=y===3&&this.type!==3;for(let ne=0,oe=C.length;ne<oe;ne++){let fe=C[ne],me=fe.shadow;if(me===void 0){console.warn("THREE.WebGLShadowMap:",fe,"has no shadow.");continue}if(me.autoUpdate===!1&&me.needsUpdate===!1)continue;n.copy(me.mapSize);let Se=me.getFrameExtents();if(n.multiply(Se),s.copy(me.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/Se.x),n.x=s.x*Se.x,me.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/Se.y),n.y=s.y*Se.y,me.mapSize.y=s.y)),me.map===null||K===!0||ee===!0){let re=this.type!==3?{minFilter:Ci,magFilter:Ci}:{};me.map!==null&&me.map.dispose(),me.map=new Xn(n.x,n.y,re),me.map.texture.name=fe.name+".shadowMap",me.camera.updateProjectionMatrix()}r.setRenderTarget(me.map),r.clear();let Be=me.getViewportCount();for(let re=0;re<Be;re++){let _e=me.getViewport(re);a.set(s.x*_e.x,s.y*_e.y,s.x*_e.z,s.y*_e.w),Y.viewport(a),me.updateMatrices(fe,re),i=me.getFrustum(),S(O,F,me.camera,fe,this.type)}me.isPointLightShadow!==!0&&this.type===3&&x(me,F),me.needsUpdate=!1}y=this.type,g.needsUpdate=!1,r.setRenderTarget(E,R,j)}}var ov={[a_]:1,[l_]:6,[h_]:7,[c_]:5,[o_]:0,[d_]:2,[m_]:4,[u_]:3};function lv(r,e){let t=new function(){let L=!1,z=new Tt,q=null,de=new Tt(0,0,0,0);return{setMask:function(X){q===X||L||(r.colorMask(X,X,X,X),q=X)},setLocked:function(X){L=X},setClear:function(X,ce,he,ue,we){we===!0&&(X*=ue,ce*=ue,he*=ue),z.set(X,ce,he,ue),de.equals(z)===!1&&(r.clearColor(X,ce,he,ue),de.copy(z))},reset:function(){L=!1,q=null,de.set(-1,0,0,0)}}},i=new function(){let L=!1,z=!1,q=null,de=null,X=null;return{setReversed:function(ce){if(z!==ce){let he=e.get("EXT_clip_control");z?he.clipControlEXT(he.LOWER_LEFT_EXT,he.ZERO_TO_ONE_EXT):he.clipControlEXT(he.LOWER_LEFT_EXT,he.NEGATIVE_ONE_TO_ONE_EXT);let ue=X;X=null,this.setClear(ue)}z=ce},getReversed:function(){return z},setTest:function(ce){ce?Ne(r.DEPTH_TEST):Ee(r.DEPTH_TEST)},setMask:function(ce){q===ce||L||(r.depthMask(ce),q=ce)},setFunc:function(ce){if(z&&(ce=ov[ce]),de!==ce){switch(ce){case 0:r.depthFunc(r.NEVER);break;case 1:r.depthFunc(r.ALWAYS);break;case 2:r.depthFunc(r.LESS);break;case 3:default:r.depthFunc(r.LEQUAL);break;case 4:r.depthFunc(r.EQUAL);break;case 5:r.depthFunc(r.GEQUAL);break;case 6:r.depthFunc(r.GREATER);break;case 7:r.depthFunc(r.NOTEQUAL)}de=ce}},setLocked:function(ce){L=ce},setClear:function(ce){X!==ce&&(z&&(ce=1-ce),r.clearDepth(ce),X=ce)},reset:function(){L=!1,q=null,de=null,X=null,z=!1}}},n=new function(){let L=!1,z=null,q=null,de=null,X=null,ce=null,he=null,ue=null,we=null;return{setTest:function(Ce){L||(Ce?Ne(r.STENCIL_TEST):Ee(r.STENCIL_TEST))},setMask:function(Ce){z===Ce||L||(r.stencilMask(Ce),z=Ce)},setFunc:function(Ce,De,qe){q===Ce&&de===De&&X===qe||(r.stencilFunc(Ce,De,qe),q=Ce,de=De,X=qe)},setOp:function(Ce,De,qe){ce===Ce&&he===De&&ue===qe||(r.stencilOp(Ce,De,qe),ce=Ce,he=De,ue=qe)},setLocked:function(Ce){L=Ce},setClear:function(Ce){we!==Ce&&(r.clearStencil(Ce),we=Ce)},reset:function(){L=!1,z=null,q=null,de=null,X=null,ce=null,he=null,ue=null,we=null}}},s=new WeakMap,a=new WeakMap,o={},l={},c=new WeakMap,h=[],u=null,d=!1,m=null,f=null,v=null,g=null,y=null,x=null,b=null,S=new Ae(0,0,0),P=0,C=!1,O=null,F=null,E=null,R=null,j=null,Y=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,ee=0,ne=r.getParameter(r.VERSION);ne.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(ne)[1]),K=ee>=1):ne.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),K=ee>=2);let oe=null,fe={},me=r.getParameter(r.SCISSOR_BOX),Se=r.getParameter(r.VIEWPORT),Be=new Tt().fromArray(me),re=new Tt().fromArray(Se);function _e(L,z,q,de){let X=new Uint8Array(4),ce=r.createTexture();r.bindTexture(L,ce),r.texParameteri(L,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(L,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let he=0;he<q;he++)L===r.TEXTURE_3D||L===r.TEXTURE_2D_ARRAY?r.texImage3D(z,0,r.RGBA,1,1,de,0,r.RGBA,r.UNSIGNED_BYTE,X):r.texImage2D(z+he,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,X);return ce}let Ie={};function Ne(L){o[L]!==!0&&(r.enable(L),o[L]=!0)}function Ee(L){o[L]!==!1&&(r.disable(L),o[L]=!1)}Ie[r.TEXTURE_2D]=_e(r.TEXTURE_2D,r.TEXTURE_2D,1),Ie[r.TEXTURE_CUBE_MAP]=_e(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ie[r.TEXTURE_2D_ARRAY]=_e(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),Ie[r.TEXTURE_3D]=_e(r.TEXTURE_3D,r.TEXTURE_3D,1,1),t.setClear(0,0,0,1),i.setClear(1),n.setClear(0),Ne(r.DEPTH_TEST),i.setFunc(3),G(!1),B(1),Ne(r.CULL_FACE),W(0);let U={[Br]:r.FUNC_ADD,[jg]:r.FUNC_SUBTRACT,[Xg]:r.FUNC_REVERSE_SUBTRACT};U[103]=r.MIN,U[104]=r.MAX;let N={[qg]:r.ZERO,[Yg]:r.ONE,[Zg]:r.SRC_COLOR,[Dc]:r.SRC_ALPHA,[t_]:r.SRC_ALPHA_SATURATE,[Qg]:r.DST_COLOR,[Kg]:r.DST_ALPHA,[$g]:r.ONE_MINUS_SRC_COLOR,[Fc]:r.ONE_MINUS_SRC_ALPHA,[e_]:r.ONE_MINUS_DST_COLOR,[Jg]:r.ONE_MINUS_DST_ALPHA,[i_]:r.CONSTANT_COLOR,[n_]:r.ONE_MINUS_CONSTANT_COLOR,[r_]:r.CONSTANT_ALPHA,[s_]:r.ONE_MINUS_CONSTANT_ALPHA};function W(L,z,q,de,X,ce,he,ue,we,Ce){if(L!==0){if(d===!1&&(Ne(r.BLEND),d=!0),L===5)X=X||z,ce=ce||q,he=he||de,z===f&&X===y||(r.blendEquationSeparate(U[z],U[X]),f=z,y=X),q===v&&de===g&&ce===x&&he===b||(r.blendFuncSeparate(N[q],N[de],N[ce],N[he]),v=q,g=de,x=ce,b=he),ue.equals(S)!==!1&&we===P||(r.blendColor(ue.r,ue.g,ue.b,we),S.copy(ue),P=we),m=L,C=!1;else if(L!==m||Ce!==C){if(f===Br&&y===Br||(r.blendEquation(r.FUNC_ADD),f=Br,y=Br),Ce)switch(L){case 1:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFunc(r.ONE,r.ONE);break;case 3:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case 4:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L)}else switch(L){case 1:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case 2:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case 3:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case 4:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L)}v=null,g=null,x=null,b=null,S.set(0,0,0),P=0,m=L,C=Ce}}else d===!0&&(Ee(r.BLEND),d=!1)}function G(L){O!==L&&(L?r.frontFace(r.CW):r.frontFace(r.CCW),O=L)}function B(L){L!==0?(Ne(r.CULL_FACE),L!==F&&(L===1?r.cullFace(r.BACK):L===2?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Ee(r.CULL_FACE),F=L}function H(L,z,q){L?(Ne(r.POLYGON_OFFSET_FILL),R===z&&j===q||(r.polygonOffset(z,q),R=z,j=q)):Ee(r.POLYGON_OFFSET_FILL)}return{buffers:{color:t,depth:i,stencil:n},enable:Ne,disable:Ee,bindFramebuffer:function(L,z){return l[L]!==z&&(r.bindFramebuffer(L,z),l[L]=z,L===r.DRAW_FRAMEBUFFER&&(l[r.FRAMEBUFFER]=z),L===r.FRAMEBUFFER&&(l[r.DRAW_FRAMEBUFFER]=z),!0)},drawBuffers:function(L,z){let q=h,de=!1;if(L){q=c.get(z),q===void 0&&(q=[],c.set(z,q));let X=L.textures;if(q.length!==X.length||q[0]!==r.COLOR_ATTACHMENT0){for(let ce=0,he=X.length;ce<he;ce++)q[ce]=r.COLOR_ATTACHMENT0+ce;q.length=X.length,de=!0}}else q[0]!==r.BACK&&(q[0]=r.BACK,de=!0);de&&r.drawBuffers(q)},useProgram:function(L){return u!==L&&(r.useProgram(L),u=L,!0)},setBlending:W,setMaterial:function(L,z){L.side===2?Ee(r.CULL_FACE):Ne(r.CULL_FACE);let q=L.side===1;z&&(q=!q),G(q),L.blending===1&&L.transparent===!1?W(0):W(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),i.setFunc(L.depthFunc),i.setTest(L.depthTest),i.setMask(L.depthWrite),t.setMask(L.colorWrite);let de=L.stencilWrite;n.setTest(de),de&&(n.setMask(L.stencilWriteMask),n.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),n.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),H(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Ne(r.SAMPLE_ALPHA_TO_COVERAGE):Ee(r.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:G,setCullFace:B,setLineWidth:function(L){L!==E&&(K&&r.lineWidth(L),E=L)},setPolygonOffset:H,setScissorTest:function(L){L?Ne(r.SCISSOR_TEST):Ee(r.SCISSOR_TEST)},activeTexture:function(L){L===void 0&&(L=r.TEXTURE0+Y-1),oe!==L&&(r.activeTexture(L),oe=L)},bindTexture:function(L,z,q){q===void 0&&(q=oe===null?r.TEXTURE0+Y-1:oe);let de=fe[q];de===void 0&&(de={type:void 0,texture:void 0},fe[q]=de),de.type===L&&de.texture===z||(oe!==q&&(r.activeTexture(q),oe=q),r.bindTexture(L,z||Ie[L]),de.type=L,de.texture=z)},unbindTexture:function(){let L=fe[oe];L!==void 0&&L.type!==void 0&&(r.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)},compressedTexImage2D:function(){try{r.compressedTexImage2D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},compressedTexImage3D:function(){try{r.compressedTexImage3D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},texImage2D:function(){try{r.texImage2D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},texImage3D:function(){try{r.texImage3D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},updateUBOMapping:function(L,z){let q=a.get(z);q===void 0&&(q=new WeakMap,a.set(z,q));let de=q.get(L);de===void 0&&(de=r.getUniformBlockIndex(z,L.name),q.set(L,de))},uniformBlockBinding:function(L,z){let q=a.get(z).get(L);s.get(z)!==q&&(r.uniformBlockBinding(z,q,L.__bindingPointIndex),s.set(z,q))},texStorage2D:function(){try{r.texStorage2D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},texStorage3D:function(){try{r.texStorage3D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},texSubImage2D:function(){try{r.texSubImage2D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},texSubImage3D:function(){try{r.texSubImage3D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},compressedTexSubImage2D:function(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},compressedTexSubImage3D:function(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(L){console.error("THREE.WebGLState:",L)}},scissor:function(L){Be.equals(L)===!1&&(r.scissor(L.x,L.y,L.z,L.w),Be.copy(L))},viewport:function(L){re.equals(L)===!1&&(r.viewport(L.x,L.y,L.z,L.w),re.copy(L))},reset:function(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),i.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),o={},oe=null,fe={},l={},c=new WeakMap,h=[],u=null,d=!1,m=null,f=null,v=null,g=null,y=null,x=null,b=null,S=new Ae(0,0,0),P=0,C=!1,O=null,F=null,E=null,R=null,j=null,Be.set(0,0,r.canvas.width,r.canvas.height),re.set(0,0,r.canvas.width,r.canvas.height),t.reset(),i.reset(),n.reset()}}}function Fm(r,e,t,i){let n=function(s){switch(s){case cr:case fp:return{byteLength:1,components:1};case _a:case gp:case Ua:return{byteLength:2,components:1};case pu:case fu:return{byteLength:2,components:4};case zr:case mu:case pn:return{byteLength:4,components:1};case _p:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}(i);switch(t){case vp:case xp:return r*e;case Mp:return r*e*2;case gu:case _u:return r*e/n.components*n.byteLength;case bp:case vu:return r*e*2/n.components*n.byteLength;case yp:return r*e*3/n.components*n.byteLength;case fn:case yu:return r*e*4/n.components*n.byteLength;case ko:case Uo:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case Oo:case Do:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Hc:case Wc:return Math.max(r,16)*Math.max(e,8)/4;case zc:case Gc:return Math.max(r,8)*Math.max(e,8)/2;case jc:case Xc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*8;case qc:case Yc:return Math.floor((r+3)/4)*Math.floor((e+3)/4)*16;case Zc:return Math.floor((r+4)/5)*Math.floor((e+3)/4)*16;case $c:return Math.floor((r+4)/5)*Math.floor((e+4)/5)*16;case Kc:return Math.floor((r+5)/6)*Math.floor((e+4)/5)*16;case Jc:return Math.floor((r+5)/6)*Math.floor((e+5)/6)*16;case Qc:return Math.floor((r+7)/8)*Math.floor((e+4)/5)*16;case eh:return Math.floor((r+7)/8)*Math.floor((e+5)/6)*16;case th:return Math.floor((r+7)/8)*Math.floor((e+7)/8)*16;case ih:return Math.floor((r+9)/10)*Math.floor((e+4)/5)*16;case nh:return Math.floor((r+9)/10)*Math.floor((e+5)/6)*16;case rh:return Math.floor((r+9)/10)*Math.floor((e+7)/8)*16;case sh:return Math.floor((r+9)/10)*Math.floor((e+9)/10)*16;case ah:return Math.floor((r+11)/12)*Math.floor((e+9)/10)*16;case oh:return Math.floor((r+11)/12)*Math.floor((e+11)/12)*16;case Fo:case lh:case ch:return Math.ceil(r/4)*Math.ceil(e/4)*16;case Sp:case hh:return Math.ceil(r/4)*Math.ceil(e/4)*8;case uh:case dh:return Math.ceil(r/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function cv(r,e,t,i,n,s,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),c=new pe,h=new WeakMap,u,d=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(U,N){return m?new OffscreenCanvas(U,N):ya("canvas")}function v(U,N,W){let G=1,B=Ee(U);if((B.width>W||B.height>W)&&(G=W/Math.max(B.width,B.height)),G<1){if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){let H=Math.floor(G*B.width),L=Math.floor(G*B.height);u===void 0&&(u=f(H,L));let z=N?f(H,L):u;return z.width=H,z.height=L,z.getContext("2d").drawImage(U,0,0,H,L),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+B.width+"x"+B.height+") to ("+H+"x"+L+")."),z}return"data"in U&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+B.width+"x"+B.height+")."),U}return U}function g(U){return U.generateMipmaps}function y(U){r.generateMipmap(U)}function x(U){return U.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?r.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function b(U,N,W,G,B=!1){if(U!==null){if(r[U]!==void 0)return r[U];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let H=N;if(N===r.RED&&(W===r.FLOAT&&(H=r.R32F),W===r.HALF_FLOAT&&(H=r.R16F),W===r.UNSIGNED_BYTE&&(H=r.R8)),N===r.RED_INTEGER&&(W===r.UNSIGNED_BYTE&&(H=r.R8UI),W===r.UNSIGNED_SHORT&&(H=r.R16UI),W===r.UNSIGNED_INT&&(H=r.R32UI),W===r.BYTE&&(H=r.R8I),W===r.SHORT&&(H=r.R16I),W===r.INT&&(H=r.R32I)),N===r.RG&&(W===r.FLOAT&&(H=r.RG32F),W===r.HALF_FLOAT&&(H=r.RG16F),W===r.UNSIGNED_BYTE&&(H=r.RG8)),N===r.RG_INTEGER&&(W===r.UNSIGNED_BYTE&&(H=r.RG8UI),W===r.UNSIGNED_SHORT&&(H=r.RG16UI),W===r.UNSIGNED_INT&&(H=r.RG32UI),W===r.BYTE&&(H=r.RG8I),W===r.SHORT&&(H=r.RG16I),W===r.INT&&(H=r.RG32I)),N===r.RGB_INTEGER&&(W===r.UNSIGNED_BYTE&&(H=r.RGB8UI),W===r.UNSIGNED_SHORT&&(H=r.RGB16UI),W===r.UNSIGNED_INT&&(H=r.RGB32UI),W===r.BYTE&&(H=r.RGB8I),W===r.SHORT&&(H=r.RGB16I),W===r.INT&&(H=r.RGB32I)),N===r.RGBA_INTEGER&&(W===r.UNSIGNED_BYTE&&(H=r.RGBA8UI),W===r.UNSIGNED_SHORT&&(H=r.RGBA16UI),W===r.UNSIGNED_INT&&(H=r.RGBA32UI),W===r.BYTE&&(H=r.RGBA8I),W===r.SHORT&&(H=r.RGBA16I),W===r.INT&&(H=r.RGBA32I)),N===r.RGB&&W===r.UNSIGNED_INT_5_9_9_9_REV&&(H=r.RGB9_E5),N===r.RGBA){let L=B?Tl:pt.getTransfer(G);W===r.FLOAT&&(H=r.RGBA32F),W===r.HALF_FLOAT&&(H=r.RGBA16F),W===r.UNSIGNED_BYTE&&(H=L===Lt?r.SRGB8_ALPHA8:r.RGBA8),W===r.UNSIGNED_SHORT_4_4_4_4&&(H=r.RGBA4),W===r.UNSIGNED_SHORT_5_5_5_1&&(H=r.RGB5_A1)}return H!==r.R16F&&H!==r.R32F&&H!==r.RG16F&&H!==r.RG32F&&H!==r.RGBA16F&&H!==r.RGBA32F||e.get("EXT_color_buffer_float"),H}function S(U,N){let W;return U?N===null||N===zr||N===ws?W=r.DEPTH24_STENCIL8:N===pn?W=r.DEPTH32F_STENCIL8:N===_a&&(W=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):N===null||N===zr||N===ws?W=r.DEPTH_COMPONENT24:N===pn?W=r.DEPTH_COMPONENT32F:N===_a&&(W=r.DEPTH_COMPONENT16),W}function P(U,N){return g(U)===!0||U.isFramebufferTexture&&U.minFilter!==Ci&&U.minFilter!==Fi?Math.log2(Math.max(N.width,N.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?N.mipmaps.length:1}function C(U){let N=U.target;N.removeEventListener("dispose",C),function(W){let G=i.get(W);if(G.__webglInit===void 0)return;let B=W.source,H=d.get(B);if(H){let L=H[G.__cacheKey];L.usedTimes--,L.usedTimes===0&&F(W),Object.keys(H).length===0&&d.delete(B)}i.remove(W)}(N),N.isVideoTexture&&h.delete(N)}function O(U){let N=U.target;N.removeEventListener("dispose",O),function(W){let G=i.get(W);if(W.depthTexture&&(W.depthTexture.dispose(),i.remove(W.depthTexture)),W.isWebGLCubeRenderTarget)for(let H=0;H<6;H++){if(Array.isArray(G.__webglFramebuffer[H]))for(let L=0;L<G.__webglFramebuffer[H].length;L++)r.deleteFramebuffer(G.__webglFramebuffer[H][L]);else r.deleteFramebuffer(G.__webglFramebuffer[H]);G.__webglDepthbuffer&&r.deleteRenderbuffer(G.__webglDepthbuffer[H])}else{if(Array.isArray(G.__webglFramebuffer))for(let H=0;H<G.__webglFramebuffer.length;H++)r.deleteFramebuffer(G.__webglFramebuffer[H]);else r.deleteFramebuffer(G.__webglFramebuffer);if(G.__webglDepthbuffer&&r.deleteRenderbuffer(G.__webglDepthbuffer),G.__webglMultisampledFramebuffer&&r.deleteFramebuffer(G.__webglMultisampledFramebuffer),G.__webglColorRenderbuffer)for(let H=0;H<G.__webglColorRenderbuffer.length;H++)G.__webglColorRenderbuffer[H]&&r.deleteRenderbuffer(G.__webglColorRenderbuffer[H]);G.__webglDepthRenderbuffer&&r.deleteRenderbuffer(G.__webglDepthRenderbuffer)}let B=W.textures;for(let H=0,L=B.length;H<L;H++){let z=i.get(B[H]);z.__webglTexture&&(r.deleteTexture(z.__webglTexture),a.memory.textures--),i.remove(B[H])}i.remove(W)}(N)}function F(U){let N=i.get(U);r.deleteTexture(N.__webglTexture);let W=U.source;delete d.get(W)[N.__cacheKey],a.memory.textures--}let E=0;function R(U,N){let W=i.get(U);if(U.isVideoTexture&&function(G){let B=a.render.frame;h.get(G)!==B&&(h.set(G,B),G.update())}(U),U.isRenderTargetTexture===!1&&U.version>0&&W.__version!==U.version){let G=U.image;if(G===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(G.complete!==!1)return void oe(W,U,N);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}t.bindTexture(r.TEXTURE_2D,W.__webglTexture,r.TEXTURE0+N)}let j={[Wn]:r.REPEAT,[Vr]:r.CLAMP_TO_EDGE,[ga]:r.MIRRORED_REPEAT},Y={[Ci]:r.NEAREST,[du]:r.NEAREST_MIPMAP_NEAREST,[fs]:r.NEAREST_MIPMAP_LINEAR,[Fi]:r.LINEAR,[ua]:r.LINEAR_MIPMAP_NEAREST,[Hn]:r.LINEAR_MIPMAP_LINEAR},K={[__]:r.NEVER,[w_]:r.ALWAYS,[v_]:r.LESS,[x_]:r.LEQUAL,[y_]:r.EQUAL,[S_]:r.GEQUAL,[M_]:r.GREATER,[b_]:r.NOTEQUAL};function ee(U,N){if(N.type!==pn||e.has("OES_texture_float_linear")!==!1||N.magFilter!==Fi&&N.magFilter!==ua&&N.magFilter!==fs&&N.magFilter!==Hn&&N.minFilter!==Fi&&N.minFilter!==ua&&N.minFilter!==fs&&N.minFilter!==Hn||console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(U,r.TEXTURE_WRAP_S,j[N.wrapS]),r.texParameteri(U,r.TEXTURE_WRAP_T,j[N.wrapT]),U!==r.TEXTURE_3D&&U!==r.TEXTURE_2D_ARRAY||r.texParameteri(U,r.TEXTURE_WRAP_R,j[N.wrapR]),r.texParameteri(U,r.TEXTURE_MAG_FILTER,Y[N.magFilter]),r.texParameteri(U,r.TEXTURE_MIN_FILTER,Y[N.minFilter]),N.compareFunction&&(r.texParameteri(U,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(U,r.TEXTURE_COMPARE_FUNC,K[N.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(N.magFilter===Ci||N.minFilter!==fs&&N.minFilter!==Hn||N.type===pn&&e.has("OES_texture_float_linear")===!1)return;if(N.anisotropy>1||i.get(N).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");r.texParameterf(U,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(N.anisotropy,n.getMaxAnisotropy())),i.get(N).__currentAnisotropy=N.anisotropy}}}function ne(U,N){let W=!1;U.__webglInit===void 0&&(U.__webglInit=!0,N.addEventListener("dispose",C));let G=N.source,B=d.get(G);B===void 0&&(B={},d.set(G,B));let H=function(L){let z=[];return z.push(L.wrapS),z.push(L.wrapT),z.push(L.wrapR||0),z.push(L.magFilter),z.push(L.minFilter),z.push(L.anisotropy),z.push(L.internalFormat),z.push(L.format),z.push(L.type),z.push(L.generateMipmaps),z.push(L.premultiplyAlpha),z.push(L.flipY),z.push(L.unpackAlignment),z.push(L.colorSpace),z.join()}(N);if(H!==U.__cacheKey){B[H]===void 0&&(B[H]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,W=!0),B[H].usedTimes++;let L=B[U.__cacheKey];L!==void 0&&(B[U.__cacheKey].usedTimes--,L.usedTimes===0&&F(N)),U.__cacheKey=H,U.__webglTexture=B[H].texture}return W}function oe(U,N,W){let G=r.TEXTURE_2D;(N.isDataArrayTexture||N.isCompressedArrayTexture)&&(G=r.TEXTURE_2D_ARRAY),N.isData3DTexture&&(G=r.TEXTURE_3D);let B=ne(U,N),H=N.source;t.bindTexture(G,U.__webglTexture,r.TEXTURE0+W);let L=i.get(H);if(H.version!==L.__version||B===!0){t.activeTexture(r.TEXTURE0+W);let z=pt.getPrimaries(pt.workingColorSpace),q=N.colorSpace===ps?null:pt.getPrimaries(N.colorSpace),de=N.colorSpace===ps||z===q?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,N.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,N.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,N.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,de);let X=v(N.image,!1,n.maxTextureSize);X=Ne(N,X);let ce=s.convert(N.format,N.colorSpace),he=s.convert(N.type),ue,we=b(N.internalFormat,ce,he,N.colorSpace,N.isVideoTexture);ee(G,N);let Ce=N.mipmaps,De=N.isVideoTexture!==!0,qe=L.__version===void 0||B===!0,st=H.dataReady,it=P(N,X);if(N.isDepthTexture)we=S(N.format===Ts,N.type),qe&&(De?t.texStorage2D(r.TEXTURE_2D,1,we,X.width,X.height):t.texImage2D(r.TEXTURE_2D,0,we,X.width,X.height,0,ce,he,null));else if(N.isDataTexture)if(Ce.length>0){De&&qe&&t.texStorage2D(r.TEXTURE_2D,it,we,Ce[0].width,Ce[0].height);for(let Fe=0,nt=Ce.length;Fe<nt;Fe++)ue=Ce[Fe],De?st&&t.texSubImage2D(r.TEXTURE_2D,Fe,0,0,ue.width,ue.height,ce,he,ue.data):t.texImage2D(r.TEXTURE_2D,Fe,we,ue.width,ue.height,0,ce,he,ue.data);N.generateMipmaps=!1}else De?(qe&&t.texStorage2D(r.TEXTURE_2D,it,we,X.width,X.height),st&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,X.width,X.height,ce,he,X.data)):t.texImage2D(r.TEXTURE_2D,0,we,X.width,X.height,0,ce,he,X.data);else if(N.isCompressedTexture)if(N.isCompressedArrayTexture){De&&qe&&t.texStorage3D(r.TEXTURE_2D_ARRAY,it,we,Ce[0].width,Ce[0].height,X.depth);for(let Fe=0,nt=Ce.length;Fe<nt;Fe++)if(ue=Ce[Fe],N.format!==fn)if(ce!==null)if(De){if(st)if(N.layerUpdates.size>0){let $e=Fm(ue.width,ue.height,N.format,N.type);for(let wt of N.layerUpdates){let ve=ue.data.subarray(wt*$e/ue.data.BYTES_PER_ELEMENT,(wt+1)*$e/ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,Fe,0,0,wt,ue.width,ue.height,1,ce,ve)}N.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,Fe,0,0,0,ue.width,ue.height,X.depth,ce,ue.data)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,Fe,we,ue.width,ue.height,X.depth,0,ue.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else De?st&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,Fe,0,0,0,ue.width,ue.height,X.depth,ce,he,ue.data):t.texImage3D(r.TEXTURE_2D_ARRAY,Fe,we,ue.width,ue.height,X.depth,0,ce,he,ue.data)}else{De&&qe&&t.texStorage2D(r.TEXTURE_2D,it,we,Ce[0].width,Ce[0].height);for(let Fe=0,nt=Ce.length;Fe<nt;Fe++)ue=Ce[Fe],N.format!==fn?ce!==null?De?st&&t.compressedTexSubImage2D(r.TEXTURE_2D,Fe,0,0,ue.width,ue.height,ce,ue.data):t.compressedTexImage2D(r.TEXTURE_2D,Fe,we,ue.width,ue.height,0,ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):De?st&&t.texSubImage2D(r.TEXTURE_2D,Fe,0,0,ue.width,ue.height,ce,he,ue.data):t.texImage2D(r.TEXTURE_2D,Fe,we,ue.width,ue.height,0,ce,he,ue.data)}else if(N.isDataArrayTexture)if(De){if(qe&&t.texStorage3D(r.TEXTURE_2D_ARRAY,it,we,X.width,X.height,X.depth),st)if(N.layerUpdates.size>0){let Fe=Fm(X.width,X.height,N.format,N.type);for(let nt of N.layerUpdates){let $e=X.data.subarray(nt*Fe/X.data.BYTES_PER_ELEMENT,(nt+1)*Fe/X.data.BYTES_PER_ELEMENT);t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,nt,X.width,X.height,1,ce,he,$e)}N.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,X.width,X.height,X.depth,ce,he,X.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,we,X.width,X.height,X.depth,0,ce,he,X.data);else if(N.isData3DTexture)De?(qe&&t.texStorage3D(r.TEXTURE_3D,it,we,X.width,X.height,X.depth),st&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,X.width,X.height,X.depth,ce,he,X.data)):t.texImage3D(r.TEXTURE_3D,0,we,X.width,X.height,X.depth,0,ce,he,X.data);else if(N.isFramebufferTexture){if(qe)if(De)t.texStorage2D(r.TEXTURE_2D,it,we,X.width,X.height);else{let Fe=X.width,nt=X.height;for(let $e=0;$e<it;$e++)t.texImage2D(r.TEXTURE_2D,$e,we,Fe,nt,0,ce,he,null),Fe>>=1,nt>>=1}}else if(Ce.length>0){if(De&&qe){let Fe=Ee(Ce[0]);t.texStorage2D(r.TEXTURE_2D,it,we,Fe.width,Fe.height)}for(let Fe=0,nt=Ce.length;Fe<nt;Fe++)ue=Ce[Fe],De?st&&t.texSubImage2D(r.TEXTURE_2D,Fe,0,0,ce,he,ue):t.texImage2D(r.TEXTURE_2D,Fe,we,ce,he,ue);N.generateMipmaps=!1}else if(De){if(qe){let Fe=Ee(X);t.texStorage2D(r.TEXTURE_2D,it,we,Fe.width,Fe.height)}st&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ce,he,X)}else t.texImage2D(r.TEXTURE_2D,0,we,ce,he,X);g(N)&&y(G),L.__version=H.version,N.onUpdate&&N.onUpdate(N)}U.__version=N.version}function fe(U,N,W,G,B,H){let L=s.convert(W.format,W.colorSpace),z=s.convert(W.type),q=b(W.internalFormat,L,z,W.colorSpace),de=i.get(N),X=i.get(W);if(X.__renderTarget=N,!de.__hasExternalTextures){let ce=Math.max(1,N.width>>H),he=Math.max(1,N.height>>H);B===r.TEXTURE_3D||B===r.TEXTURE_2D_ARRAY?t.texImage3D(B,H,q,ce,he,N.depth,0,L,z,null):t.texImage2D(B,H,q,ce,he,0,L,z,null)}t.bindFramebuffer(r.FRAMEBUFFER,U),Ie(N)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,G,B,X.__webglTexture,0,_e(N)):(B===r.TEXTURE_2D||B>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&B<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,G,B,X.__webglTexture,H),t.bindFramebuffer(r.FRAMEBUFFER,null)}function me(U,N,W){if(r.bindRenderbuffer(r.RENDERBUFFER,U),N.depthBuffer){let G=N.depthTexture,B=G&&G.isDepthTexture?G.type:null,H=S(N.stencilBuffer,B),L=N.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,z=_e(N);Ie(N)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,z,H,N.width,N.height):W?r.renderbufferStorageMultisample(r.RENDERBUFFER,z,H,N.width,N.height):r.renderbufferStorage(r.RENDERBUFFER,H,N.width,N.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,L,r.RENDERBUFFER,U)}else{let G=N.textures;for(let B=0;B<G.length;B++){let H=G[B],L=s.convert(H.format,H.colorSpace),z=s.convert(H.type),q=b(H.internalFormat,L,z,H.colorSpace),de=_e(N);W&&Ie(N)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,de,q,N.width,N.height):Ie(N)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,de,q,N.width,N.height):r.renderbufferStorage(r.RENDERBUFFER,q,N.width,N.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Se(U){let N=i.get(U),W=U.isWebGLCubeRenderTarget===!0;if(N.__boundDepthTexture!==U.depthTexture){let G=U.depthTexture;if(N.__depthDisposeCallback&&N.__depthDisposeCallback(),G){let B=()=>{delete N.__boundDepthTexture,delete N.__depthDisposeCallback,G.removeEventListener("dispose",B)};G.addEventListener("dispose",B),N.__depthDisposeCallback=B}N.__boundDepthTexture=G}if(U.depthTexture&&!N.__autoAllocateDepthBuffer){if(W)throw new Error("target.depthTexture not supported in Cube render targets");(function(G,B){if(B&&B.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,G),!B.depthTexture||!B.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let H=i.get(B.depthTexture);H.__renderTarget=B,H.__webglTexture&&B.depthTexture.image.width===B.width&&B.depthTexture.image.height===B.height||(B.depthTexture.image.width=B.width,B.depthTexture.image.height=B.height,B.depthTexture.needsUpdate=!0),R(B.depthTexture,0);let L=H.__webglTexture,z=_e(B);if(B.depthTexture.format===va)Ie(B)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,L,0,z):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,L,0);else{if(B.depthTexture.format!==Ts)throw new Error("Unknown depthTexture format");Ie(B)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,L,0,z):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,L,0)}})(N.__webglFramebuffer,U)}else if(W){N.__webglDepthbuffer=[];for(let G=0;G<6;G++)if(t.bindFramebuffer(r.FRAMEBUFFER,N.__webglFramebuffer[G]),N.__webglDepthbuffer[G]===void 0)N.__webglDepthbuffer[G]=r.createRenderbuffer(),me(N.__webglDepthbuffer[G],U,!1);else{let B=U.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,H=N.__webglDepthbuffer[G];r.bindRenderbuffer(r.RENDERBUFFER,H),r.framebufferRenderbuffer(r.FRAMEBUFFER,B,r.RENDERBUFFER,H)}}else if(t.bindFramebuffer(r.FRAMEBUFFER,N.__webglFramebuffer),N.__webglDepthbuffer===void 0)N.__webglDepthbuffer=r.createRenderbuffer(),me(N.__webglDepthbuffer,U,!1);else{let G=U.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,B=N.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,B),r.framebufferRenderbuffer(r.FRAMEBUFFER,G,r.RENDERBUFFER,B)}t.bindFramebuffer(r.FRAMEBUFFER,null)}let Be=[],re=[];function _e(U){return Math.min(n.maxSamples,U.samples)}function Ie(U){let N=i.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&N.__useRenderToTexture!==!1}function Ne(U,N){let W=U.colorSpace,G=U.format,B=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||W!==xi&&W!==ps&&(pt.getTransfer(W)===Lt?G===fn&&B===cr||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",W)),N}function Ee(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=function(){let U=E;return U>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+n.maxTextures),E+=1,U},this.resetTextureUnits=function(){E=0},this.setTexture2D=R,this.setTexture2DArray=function(U,N){let W=i.get(U);U.version>0&&W.__version!==U.version?oe(W,U,N):t.bindTexture(r.TEXTURE_2D_ARRAY,W.__webglTexture,r.TEXTURE0+N)},this.setTexture3D=function(U,N){let W=i.get(U);U.version>0&&W.__version!==U.version?oe(W,U,N):t.bindTexture(r.TEXTURE_3D,W.__webglTexture,r.TEXTURE0+N)},this.setTextureCube=function(U,N){let W=i.get(U);U.version>0&&W.__version!==U.version?function(G,B,H){if(B.image.length!==6)return;let L=ne(G,B),z=B.source;t.bindTexture(r.TEXTURE_CUBE_MAP,G.__webglTexture,r.TEXTURE0+H);let q=i.get(z);if(z.version!==q.__version||L===!0){t.activeTexture(r.TEXTURE0+H);let de=pt.getPrimaries(pt.workingColorSpace),X=B.colorSpace===ps?null:pt.getPrimaries(B.colorSpace),ce=B.colorSpace===ps||de===X?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,B.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,B.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,ce);let he=B.isCompressedTexture||B.image[0].isCompressedTexture,ue=B.image[0]&&B.image[0].isDataTexture,we=[];for(let ve=0;ve<6;ve++)we[ve]=he||ue?ue?B.image[ve].image:B.image[ve]:v(B.image[ve],!0,n.maxCubemapSize),we[ve]=Ne(B,we[ve]);let Ce=we[0],De=s.convert(B.format,B.colorSpace),qe=s.convert(B.type),st=b(B.internalFormat,De,qe,B.colorSpace),it=B.isVideoTexture!==!0,Fe=q.__version===void 0||L===!0,nt=z.dataReady,$e,wt=P(B,Ce);if(ee(r.TEXTURE_CUBE_MAP,B),he){it&&Fe&&t.texStorage2D(r.TEXTURE_CUBE_MAP,wt,st,Ce.width,Ce.height);for(let ve=0;ve<6;ve++){$e=we[ve].mipmaps;for(let tt=0;tt<$e.length;tt++){let gt=$e[tt];B.format!==fn?De!==null?it?nt&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt,0,0,gt.width,gt.height,De,gt.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt,st,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):it?nt&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt,0,0,gt.width,gt.height,De,qe,gt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt,st,gt.width,gt.height,0,De,qe,gt.data)}}}else{if($e=B.mipmaps,it&&Fe){$e.length>0&&wt++;let ve=Ee(we[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,wt,st,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(ue){it?nt&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,we[ve].width,we[ve].height,De,qe,we[ve].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,st,we[ve].width,we[ve].height,0,De,qe,we[ve].data);for(let tt=0;tt<$e.length;tt++){let gt=$e[tt].image[ve].image;it?nt&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt+1,0,0,gt.width,gt.height,De,qe,gt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt+1,st,gt.width,gt.height,0,De,qe,gt.data)}}else{it?nt&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,De,qe,we[ve]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,st,De,qe,we[ve]);for(let tt=0;tt<$e.length;tt++){let gt=$e[tt];it?nt&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt+1,0,0,De,qe,gt.image[ve]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ve,tt+1,st,De,qe,gt.image[ve])}}}g(B)&&y(r.TEXTURE_CUBE_MAP),q.__version=z.version,B.onUpdate&&B.onUpdate(B)}G.__version=B.version}(W,U,N):t.bindTexture(r.TEXTURE_CUBE_MAP,W.__webglTexture,r.TEXTURE0+N)},this.rebindTextures=function(U,N,W){let G=i.get(U);N!==void 0&&fe(G.__webglFramebuffer,U,U.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),W!==void 0&&Se(U)},this.setupRenderTarget=function(U){let N=U.texture,W=i.get(U),G=i.get(N);U.addEventListener("dispose",O);let B=U.textures,H=U.isWebGLCubeRenderTarget===!0,L=B.length>1;if(L||(G.__webglTexture===void 0&&(G.__webglTexture=r.createTexture()),G.__version=N.version,a.memory.textures++),H){W.__webglFramebuffer=[];for(let z=0;z<6;z++)if(N.mipmaps&&N.mipmaps.length>0){W.__webglFramebuffer[z]=[];for(let q=0;q<N.mipmaps.length;q++)W.__webglFramebuffer[z][q]=r.createFramebuffer()}else W.__webglFramebuffer[z]=r.createFramebuffer()}else{if(N.mipmaps&&N.mipmaps.length>0){W.__webglFramebuffer=[];for(let z=0;z<N.mipmaps.length;z++)W.__webglFramebuffer[z]=r.createFramebuffer()}else W.__webglFramebuffer=r.createFramebuffer();if(L)for(let z=0,q=B.length;z<q;z++){let de=i.get(B[z]);de.__webglTexture===void 0&&(de.__webglTexture=r.createTexture(),a.memory.textures++)}if(U.samples>0&&Ie(U)===!1){W.__webglMultisampledFramebuffer=r.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let z=0;z<B.length;z++){let q=B[z];W.__webglColorRenderbuffer[z]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,W.__webglColorRenderbuffer[z]);let de=s.convert(q.format,q.colorSpace),X=s.convert(q.type),ce=b(q.internalFormat,de,X,q.colorSpace,U.isXRRenderTarget===!0),he=_e(U);r.renderbufferStorageMultisample(r.RENDERBUFFER,he,ce,U.width,U.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+z,r.RENDERBUFFER,W.__webglColorRenderbuffer[z])}r.bindRenderbuffer(r.RENDERBUFFER,null),U.depthBuffer&&(W.__webglDepthRenderbuffer=r.createRenderbuffer(),me(W.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(H){t.bindTexture(r.TEXTURE_CUBE_MAP,G.__webglTexture),ee(r.TEXTURE_CUBE_MAP,N);for(let z=0;z<6;z++)if(N.mipmaps&&N.mipmaps.length>0)for(let q=0;q<N.mipmaps.length;q++)fe(W.__webglFramebuffer[z][q],U,N,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+z,q);else fe(W.__webglFramebuffer[z],U,N,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+z,0);g(N)&&y(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(L){for(let z=0,q=B.length;z<q;z++){let de=B[z],X=i.get(de);t.bindTexture(r.TEXTURE_2D,X.__webglTexture),ee(r.TEXTURE_2D,de),fe(W.__webglFramebuffer,U,de,r.COLOR_ATTACHMENT0+z,r.TEXTURE_2D,0),g(de)&&y(r.TEXTURE_2D)}t.unbindTexture()}else{let z=r.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(z=U.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(z,G.__webglTexture),ee(z,N),N.mipmaps&&N.mipmaps.length>0)for(let q=0;q<N.mipmaps.length;q++)fe(W.__webglFramebuffer[q],U,N,r.COLOR_ATTACHMENT0,z,q);else fe(W.__webglFramebuffer,U,N,r.COLOR_ATTACHMENT0,z,0);g(N)&&y(z),t.unbindTexture()}U.depthBuffer&&Se(U)},this.updateRenderTargetMipmap=function(U){let N=U.textures;for(let W=0,G=N.length;W<G;W++){let B=N[W];if(g(B)){let H=x(U),L=i.get(B).__webglTexture;t.bindTexture(H,L),y(H),t.unbindTexture()}}},this.updateMultisampleRenderTarget=function(U){if(U.samples>0){if(Ie(U)===!1){let N=U.textures,W=U.width,G=U.height,B=r.COLOR_BUFFER_BIT,H=U.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,L=i.get(U),z=N.length>1;if(z)for(let q=0;q<N.length;q++)t.bindFramebuffer(r.FRAMEBUFFER,L.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,L.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,L.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,L.__webglFramebuffer);for(let q=0;q<N.length;q++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(B|=r.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(B|=r.STENCIL_BUFFER_BIT)),z){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,L.__webglColorRenderbuffer[q]);let de=i.get(N[q]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,de,0)}r.blitFramebuffer(0,0,W,G,0,0,W,G,B,r.NEAREST),l===!0&&(Be.length=0,re.length=0,Be.push(r.COLOR_ATTACHMENT0+q),U.depthBuffer&&U.resolveDepthBuffer===!1&&(Be.push(H),re.push(H),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,re)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,Be))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),z)for(let q=0;q<N.length;q++){t.bindFramebuffer(r.FRAMEBUFFER,L.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,r.RENDERBUFFER,L.__webglColorRenderbuffer[q]);let de=i.get(N[q]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,L.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,r.TEXTURE_2D,de,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,L.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&l){let N=U.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[N])}}},this.setupDepthRenderbuffer=Se,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=Ie}function hv(r,e){return{convert:function(t,i=""){let n,s=pt.getTransfer(i);if(t===cr)return r.UNSIGNED_BYTE;if(t===pu)return r.UNSIGNED_SHORT_4_4_4_4;if(t===fu)return r.UNSIGNED_SHORT_5_5_5_1;if(t===_p)return r.UNSIGNED_INT_5_9_9_9_REV;if(t===fp)return r.BYTE;if(t===gp)return r.SHORT;if(t===_a)return r.UNSIGNED_SHORT;if(t===mu)return r.INT;if(t===zr)return r.UNSIGNED_INT;if(t===pn)return r.FLOAT;if(t===Ua)return r.HALF_FLOAT;if(t===vp)return r.ALPHA;if(t===yp)return r.RGB;if(t===fn)return r.RGBA;if(t===xp)return r.LUMINANCE;if(t===Mp)return r.LUMINANCE_ALPHA;if(t===va)return r.DEPTH_COMPONENT;if(t===Ts)return r.DEPTH_STENCIL;if(t===gu)return r.RED;if(t===_u)return r.RED_INTEGER;if(t===bp)return r.RG;if(t===vu)return r.RG_INTEGER;if(t===yu)return r.RGBA_INTEGER;if(t===ko||t===Uo||t===Oo||t===Do)if(s===Lt){if(n=e.get("WEBGL_compressed_texture_s3tc_srgb"),n===null)return null;if(t===ko)return n.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(t===Uo)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(t===Oo)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(t===Do)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(n=e.get("WEBGL_compressed_texture_s3tc"),n===null)return null;if(t===ko)return n.COMPRESSED_RGB_S3TC_DXT1_EXT;if(t===Uo)return n.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(t===Oo)return n.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(t===Do)return n.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(t===zc||t===Hc||t===Gc||t===Wc){if(n=e.get("WEBGL_compressed_texture_pvrtc"),n===null)return null;if(t===zc)return n.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(t===Hc)return n.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(t===Gc)return n.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(t===Wc)return n.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(t===jc||t===Xc||t===qc){if(n=e.get("WEBGL_compressed_texture_etc"),n===null)return null;if(t===jc||t===Xc)return s===Lt?n.COMPRESSED_SRGB8_ETC2:n.COMPRESSED_RGB8_ETC2;if(t===qc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:n.COMPRESSED_RGBA8_ETC2_EAC}if(t===Yc||t===Zc||t===$c||t===Kc||t===Jc||t===Qc||t===eh||t===th||t===ih||t===nh||t===rh||t===sh||t===ah||t===oh){if(n=e.get("WEBGL_compressed_texture_astc"),n===null)return null;if(t===Yc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:n.COMPRESSED_RGBA_ASTC_4x4_KHR;if(t===Zc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:n.COMPRESSED_RGBA_ASTC_5x4_KHR;if(t===$c)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:n.COMPRESSED_RGBA_ASTC_5x5_KHR;if(t===Kc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:n.COMPRESSED_RGBA_ASTC_6x5_KHR;if(t===Jc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:n.COMPRESSED_RGBA_ASTC_6x6_KHR;if(t===Qc)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:n.COMPRESSED_RGBA_ASTC_8x5_KHR;if(t===eh)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:n.COMPRESSED_RGBA_ASTC_8x6_KHR;if(t===th)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:n.COMPRESSED_RGBA_ASTC_8x8_KHR;if(t===ih)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:n.COMPRESSED_RGBA_ASTC_10x5_KHR;if(t===nh)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:n.COMPRESSED_RGBA_ASTC_10x6_KHR;if(t===rh)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:n.COMPRESSED_RGBA_ASTC_10x8_KHR;if(t===sh)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:n.COMPRESSED_RGBA_ASTC_10x10_KHR;if(t===ah)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:n.COMPRESSED_RGBA_ASTC_12x10_KHR;if(t===oh)return s===Lt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:n.COMPRESSED_RGBA_ASTC_12x12_KHR}if(t===Fo||t===lh||t===ch){if(n=e.get("EXT_texture_compression_bptc"),n===null)return null;if(t===Fo)return s===Lt?n.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:n.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(t===lh)return n.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(t===ch)return n.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(t===Sp||t===hh||t===uh||t===dh){if(n=e.get("EXT_texture_compression_rgtc"),n===null)return null;if(t===Fo)return n.COMPRESSED_RED_RGTC1_EXT;if(t===hh)return n.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(t===uh)return n.COMPRESSED_RED_GREEN_RGTC2_EXT;if(t===dh)return n.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return t===ws?r.UNSIGNED_INT_24_8:r[t]!==void 0?r[t]:null}}}var Rh=class extends ti{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},dt=class extends Mt{constructor(){super(),this.isGroup=!0,this.type="Group"}},uv={type:"move"},ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new dt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new dt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new dt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let n=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,i),y=this._getHandJoint(c,v);g!==null&&(y.matrix.fromArray(g.transform.matrix),y.matrix.decompose(y.position,y.rotation,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=g.radius),y.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),m=.02,f=.005;c.inputState.pinching&&d>m+f?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=m-f&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(n=t.getPose(e.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(uv)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new dt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Ch=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,i){if(this.texture===null){let n=new li;e.properties.get(n).__webglTexture=t.texture,t.depthNear==i.depthNear&&t.depthFar==i.depthFar||(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Yi({vertexShader:`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fragmentShader:`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ft(new ur(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ph=class extends jn{constructor(e,t){super();let i=this,n=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,m=null,f=null,v=new Ch,g=t.getContextAttributes(),y=null,x=null,b=[],S=[],P=new pe,C=null,O=new ti;O.viewport=new Tt;let F=new ti;F.viewport=new Tt;let E=[O,F],R=new Rh,j=null,Y=null;function K(re){let _e=S.indexOf(re.inputSource);if(_e===-1)return;let Ie=b[_e];Ie!==void 0&&(Ie.update(re.inputSource,re.frame,c||a),Ie.dispatchEvent({type:re.type,data:re.inputSource}))}function ee(){n.removeEventListener("select",K),n.removeEventListener("selectstart",K),n.removeEventListener("selectend",K),n.removeEventListener("squeeze",K),n.removeEventListener("squeezestart",K),n.removeEventListener("squeezeend",K),n.removeEventListener("end",ee),n.removeEventListener("inputsourceschange",ne);for(let re=0;re<b.length;re++){let _e=S[re];_e!==null&&(S[re]=null,b[re].disconnect(_e))}j=null,Y=null,v.reset(),e.setRenderTarget(y),m=null,d=null,u=null,n=null,x=null,Be.stop(),i.isPresenting=!1,e.setPixelRatio(C),e.setSize(P.width,P.height,!1),i.dispatchEvent({type:"sessionend"})}function ne(re){for(let _e=0;_e<re.removed.length;_e++){let Ie=re.removed[_e],Ne=S.indexOf(Ie);Ne>=0&&(S[Ne]=null,b[Ne].disconnect(Ie))}for(let _e=0;_e<re.added.length;_e++){let Ie=re.added[_e],Ne=S.indexOf(Ie);if(Ne===-1){for(let U=0;U<b.length;U++){if(U>=S.length){S.push(Ie),Ne=U;break}if(S[U]===null){S[U]=Ie,Ne=U;break}}if(Ne===-1)break}let Ee=b[Ne];Ee&&Ee.connect(Ie)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(re){let _e=b[re];return _e===void 0&&(_e=new ma,b[re]=_e),_e.getTargetRaySpace()},this.getControllerGrip=function(re){let _e=b[re];return _e===void 0&&(_e=new ma,b[re]=_e),_e.getGripSpace()},this.getHand=function(re){let _e=b[re];return _e===void 0&&(_e=new ma,b[re]=_e),_e.getHandSpace()},this.setFramebufferScaleFactor=function(re){s=re,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(re){o=re,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(re){c=re},this.getBaseLayer=function(){return d!==null?d:m},this.getBinding=function(){return u},this.getFrame=function(){return f},this.getSession=function(){return n},this.setSession=async function(re){if(n=re,n!==null){if(y=e.getRenderTarget(),n.addEventListener("select",K),n.addEventListener("selectstart",K),n.addEventListener("selectend",K),n.addEventListener("squeeze",K),n.addEventListener("squeezestart",K),n.addEventListener("squeezeend",K),n.addEventListener("end",ee),n.addEventListener("inputsourceschange",ne),g.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(P),n.renderState.layers===void 0){let _e={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:s};m=new XRWebGLLayer(n,t,_e),n.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),x=new Xn(m.framebufferWidth,m.framebufferHeight,{format:fn,type:cr,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let _e=null,Ie=null,Ne=null;g.depth&&(Ne=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,_e=g.stencil?Ts:va,Ie=g.stencil?ws:zr);let Ee={colorFormat:t.RGBA8,depthFormat:Ne,scaleFactor:s};u=new XRWebGLBinding(n,t),d=u.createProjectionLayer(Ee),n.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new Xn(d.textureWidth,d.textureHeight,{format:fn,type:cr,depthTexture:new qo(d.textureWidth,d.textureHeight,Ie,void 0,void 0,void 0,void 0,void 0,void 0,_e),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Be.setContext(n),Be.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};let oe=new T,fe=new T;function me(re,_e){_e===null?re.matrixWorld.copy(re.matrix):re.matrixWorld.multiplyMatrices(_e.matrixWorld,re.matrix),re.matrixWorldInverse.copy(re.matrixWorld).invert()}this.updateCamera=function(re){if(n===null)return;let _e=re.near,Ie=re.far;v.texture!==null&&(v.depthNear>0&&(_e=v.depthNear),v.depthFar>0&&(Ie=v.depthFar)),R.near=F.near=O.near=_e,R.far=F.far=O.far=Ie,j===R.near&&Y===R.far||(n.updateRenderState({depthNear:R.near,depthFar:R.far}),j=R.near,Y=R.far),O.layers.mask=2|re.layers.mask,F.layers.mask=4|re.layers.mask,R.layers.mask=O.layers.mask|F.layers.mask;let Ne=re.parent,Ee=R.cameras;me(R,Ne);for(let U=0;U<Ee.length;U++)me(Ee[U],Ne);Ee.length===2?function(U,N,W){oe.setFromMatrixPosition(N.matrixWorld),fe.setFromMatrixPosition(W.matrixWorld);let G=oe.distanceTo(fe),B=N.projectionMatrix.elements,H=W.projectionMatrix.elements,L=B[14]/(B[10]-1),z=B[14]/(B[10]+1),q=(B[9]+1)/B[5],de=(B[9]-1)/B[5],X=(B[8]-1)/B[0],ce=(H[8]+1)/H[0],he=L*X,ue=L*ce,we=G/(-X+ce),Ce=we*-X;if(N.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(Ce),U.translateZ(we),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),B[10]===-1)U.projectionMatrix.copy(N.projectionMatrix),U.projectionMatrixInverse.copy(N.projectionMatrixInverse);else{let De=L+we,qe=z+we,st=he-Ce,it=ue+(G-Ce),Fe=q*z/qe*De,nt=de*z/qe*De;U.projectionMatrix.makePerspective(st,it,Fe,nt,De,qe),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}(R,O,F):R.projectionMatrix.copy(O.projectionMatrix),function(U,N,W){W===null?U.matrix.copy(N.matrixWorld):(U.matrix.copy(W.matrixWorld),U.matrix.invert(),U.matrix.multiply(N.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(N.projectionMatrix),U.projectionMatrixInverse.copy(N.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=2*Cs*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}(re,R,Ne)},this.getCamera=function(){return R},this.getFoveation=function(){if(d!==null||m!==null)return l},this.setFoveation=function(re){l=re,d!==null&&(d.fixedFoveation=re),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=re)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(R)};let Se=null,Be=new Pp;Be.setAnimationLoop(function(re,_e){if(h=_e.getViewerPose(c||a),f=_e,h!==null){let Ie=h.views;m!==null&&(e.setRenderTargetFramebuffer(x,m.framebuffer),e.setRenderTarget(x));let Ne=!1;Ie.length!==R.cameras.length&&(R.cameras.length=0,Ne=!0);for(let U=0;U<Ie.length;U++){let N=Ie[U],W=null;if(m!==null)W=m.getViewport(N);else{let B=u.getViewSubImage(d,N);W=B.viewport,U===0&&(e.setRenderTargetTextures(x,B.colorTexture,d.ignoreDepthValues?void 0:B.depthStencilTexture),e.setRenderTarget(x))}let G=E[U];G===void 0&&(G=new ti,G.layers.enable(U),G.viewport=new Tt,E[U]=G),G.matrix.fromArray(N.transform.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale),G.projectionMatrix.fromArray(N.projectionMatrix),G.projectionMatrixInverse.copy(G.projectionMatrix).invert(),G.viewport.set(W.x,W.y,W.width,W.height),U===0&&(R.matrix.copy(G.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Ne===!0&&R.cameras.push(G)}let Ee=n.enabledFeatures;if(Ee&&Ee.includes("depth-sensing")){let U=u.getDepthInformation(Ie[0]);U&&U.isValid&&U.texture&&v.init(e,U,n.renderState)}}for(let Ie=0;Ie<b.length;Ie++){let Ne=S[Ie],Ee=b[Ie];Ne!==null&&Ee!==void 0&&Ee.update(Ne,_e,c||a)}Se&&Se(re,_e),_e.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:_e}),f=null}),this.setAnimationLoop=function(re){Se=re},this.dispose=function(){}}},Dr=new Ut,dv=new Pe;function mv(r,e){function t(n,s){n.matrixAutoUpdate===!0&&n.updateMatrix(),s.value.copy(n.matrix)}function i(n,s){n.opacity.value=s.opacity,s.color&&n.diffuse.value.copy(s.color),s.emissive&&n.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(n.map.value=s.map,t(s.map,n.mapTransform)),s.alphaMap&&(n.alphaMap.value=s.alphaMap,t(s.alphaMap,n.alphaMapTransform)),s.bumpMap&&(n.bumpMap.value=s.bumpMap,t(s.bumpMap,n.bumpMapTransform),n.bumpScale.value=s.bumpScale,s.side===1&&(n.bumpScale.value*=-1)),s.normalMap&&(n.normalMap.value=s.normalMap,t(s.normalMap,n.normalMapTransform),n.normalScale.value.copy(s.normalScale),s.side===1&&n.normalScale.value.negate()),s.displacementMap&&(n.displacementMap.value=s.displacementMap,t(s.displacementMap,n.displacementMapTransform),n.displacementScale.value=s.displacementScale,n.displacementBias.value=s.displacementBias),s.emissiveMap&&(n.emissiveMap.value=s.emissiveMap,t(s.emissiveMap,n.emissiveMapTransform)),s.specularMap&&(n.specularMap.value=s.specularMap,t(s.specularMap,n.specularMapTransform)),s.alphaTest>0&&(n.alphaTest.value=s.alphaTest);let a=e.get(s),o=a.envMap,l=a.envMapRotation;o&&(n.envMap.value=o,Dr.copy(l),Dr.x*=-1,Dr.y*=-1,Dr.z*=-1,o.isCubeTexture&&o.isRenderTargetTexture===!1&&(Dr.y*=-1,Dr.z*=-1),n.envMapRotation.value.setFromMatrix4(dv.makeRotationFromEuler(Dr)),n.flipEnvMap.value=o.isCubeTexture&&o.isRenderTargetTexture===!1?-1:1,n.reflectivity.value=s.reflectivity,n.ior.value=s.ior,n.refractionRatio.value=s.refractionRatio),s.lightMap&&(n.lightMap.value=s.lightMap,n.lightMapIntensity.value=s.lightMapIntensity,t(s.lightMap,n.lightMapTransform)),s.aoMap&&(n.aoMap.value=s.aoMap,n.aoMapIntensity.value=s.aoMapIntensity,t(s.aoMap,n.aoMapTransform))}return{refreshFogUniforms:function(n,s){s.color.getRGB(n.fogColor.value,Cp(r)),s.isFog?(n.fogNear.value=s.near,n.fogFar.value=s.far):s.isFogExp2&&(n.fogDensity.value=s.density)},refreshMaterialUniforms:function(n,s,a,o,l){s.isMeshBasicMaterial||s.isMeshLambertMaterial?i(n,s):s.isMeshToonMaterial?(i(n,s),function(c,h){h.gradientMap&&(c.gradientMap.value=h.gradientMap)}(n,s)):s.isMeshPhongMaterial?(i(n,s),function(c,h){c.specular.value.copy(h.specular),c.shininess.value=Math.max(h.shininess,1e-4)}(n,s)):s.isMeshStandardMaterial?(i(n,s),function(c,h){c.metalness.value=h.metalness,h.metalnessMap&&(c.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,c.metalnessMapTransform)),c.roughness.value=h.roughness,h.roughnessMap&&(c.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,c.roughnessMapTransform)),h.envMap&&(c.envMapIntensity.value=h.envMapIntensity)}(n,s),s.isMeshPhysicalMaterial&&function(c,h,u){c.ior.value=h.ior,h.sheen>0&&(c.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),c.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(c.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,c.sheenColorMapTransform)),h.sheenRoughnessMap&&(c.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,c.sheenRoughnessMapTransform))),h.clearcoat>0&&(c.clearcoat.value=h.clearcoat,c.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(c.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,c.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(c.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,c.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(c.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,c.clearcoatNormalMapTransform),c.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===1&&c.clearcoatNormalScale.value.negate())),h.dispersion>0&&(c.dispersion.value=h.dispersion),h.iridescence>0&&(c.iridescence.value=h.iridescence,c.iridescenceIOR.value=h.iridescenceIOR,c.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],c.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(c.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,c.iridescenceMapTransform)),h.iridescenceThicknessMap&&(c.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,c.iridescenceThicknessMapTransform))),h.transmission>0&&(c.transmission.value=h.transmission,c.transmissionSamplerMap.value=u.texture,c.transmissionSamplerSize.value.set(u.width,u.height),h.transmissionMap&&(c.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,c.transmissionMapTransform)),c.thickness.value=h.thickness,h.thicknessMap&&(c.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,c.thicknessMapTransform)),c.attenuationDistance.value=h.attenuationDistance,c.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(c.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(c.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,c.anisotropyMapTransform))),c.specularIntensity.value=h.specularIntensity,c.specularColor.value.copy(h.specularColor),h.specularColorMap&&(c.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,c.specularColorMapTransform)),h.specularIntensityMap&&(c.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,c.specularIntensityMapTransform))}(n,s,l)):s.isMeshMatcapMaterial?(i(n,s),function(c,h){h.matcap&&(c.matcap.value=h.matcap)}(n,s)):s.isMeshDepthMaterial?i(n,s):s.isMeshDistanceMaterial?(i(n,s),function(c,h){let u=e.get(h).light;c.referencePosition.value.setFromMatrixPosition(u.matrixWorld),c.nearDistance.value=u.shadow.camera.near,c.farDistance.value=u.shadow.camera.far}(n,s)):s.isMeshNormalMaterial?i(n,s):s.isLineBasicMaterial?(function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform))}(n,s),s.isLineDashedMaterial&&function(c,h){c.dashSize.value=h.dashSize,c.totalSize.value=h.dashSize+h.gapSize,c.scale.value=h.scale}(n,s)):s.isPointsMaterial?function(c,h,u,d){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.size.value=h.size*u,c.scale.value=.5*d,h.map&&(c.map.value=h.map,t(h.map,c.uvTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)}(n,s,a,o):s.isSpriteMaterial?function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.rotation.value=h.rotation,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)}(n,s):s.isShadowMaterial?(n.color.value.copy(s.color),n.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}}}function pv(r,e,t,i){let n={},s={},a=[],o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function l(u,d,m,f){let v=u.value,g=d+"_"+m;if(f[g]===void 0)return f[g]=typeof v=="number"||typeof v=="boolean"?v:v.clone(),!0;{let y=f[g];if(typeof v=="number"||typeof v=="boolean"){if(y!==v)return f[g]=v,!0}else if(y.equals(v)===!1)return y.copy(v),!0}return!1}function c(u){let d={boundary:0,storage:0};return typeof u=="number"||typeof u=="boolean"?(d.boundary=4,d.storage=4):u.isVector2?(d.boundary=8,d.storage=8):u.isVector3||u.isColor?(d.boundary=16,d.storage=12):u.isVector4?(d.boundary=16,d.storage=16):u.isMatrix3?(d.boundary=48,d.storage=48):u.isMatrix4?(d.boundary=64,d.storage=64):u.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",u),d}function h(u){let d=u.target;d.removeEventListener("dispose",h);let m=a.indexOf(d.__bindingPointIndex);a.splice(m,1),r.deleteBuffer(n[d.id]),delete n[d.id],delete s[d.id]}return{bind:function(u,d){let m=d.program;i.uniformBlockBinding(u,m)},update:function(u,d){let m=n[u.id];m===void 0&&(function(g){let y=g.uniforms,x=0,b=16;for(let P=0,C=y.length;P<C;P++){let O=Array.isArray(y[P])?y[P]:[y[P]];for(let F=0,E=O.length;F<E;F++){let R=O[F],j=Array.isArray(R.value)?R.value:[R.value];for(let Y=0,K=j.length;Y<K;Y++){let ee=c(j[Y]),ne=x%b,oe=ne%ee.boundary,fe=ne+oe;x+=oe,fe!==0&&b-fe<ee.storage&&(x+=b-fe),R.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=x,x+=ee.storage}}}let S=x%b;S>0&&(x+=b-S),g.__size=x,g.__cache={}}(u),m=function(g){let y=function(){for(let P=0;P<o;P++)if(a.indexOf(P)===-1)return a.push(P),P;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}();g.__bindingPointIndex=y;let x=r.createBuffer(),b=g.__size,S=g.usage;return r.bindBuffer(r.UNIFORM_BUFFER,x),r.bufferData(r.UNIFORM_BUFFER,b,S),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,y,x),x}(u),n[u.id]=m,u.addEventListener("dispose",h));let f=d.program;i.updateUBOMapping(u,f);let v=e.render.frame;s[u.id]!==v&&(function(g){let y=n[g.id],x=g.uniforms,b=g.__cache;r.bindBuffer(r.UNIFORM_BUFFER,y);for(let S=0,P=x.length;S<P;S++){let C=Array.isArray(x[S])?x[S]:[x[S]];for(let O=0,F=C.length;O<F;O++){let E=C[O];if(l(E,S,O,b)===!0){let R=E.__offset,j=Array.isArray(E.value)?E.value:[E.value],Y=0;for(let K=0;K<j.length;K++){let ee=j[K],ne=c(ee);typeof ee=="number"||typeof ee=="boolean"?(E.__data[0]=ee,r.bufferSubData(r.UNIFORM_BUFFER,R+Y,E.__data)):ee.isMatrix3?(E.__data[0]=ee.elements[0],E.__data[1]=ee.elements[1],E.__data[2]=ee.elements[2],E.__data[3]=0,E.__data[4]=ee.elements[3],E.__data[5]=ee.elements[4],E.__data[6]=ee.elements[5],E.__data[7]=0,E.__data[8]=ee.elements[6],E.__data[9]=ee.elements[7],E.__data[10]=ee.elements[8],E.__data[11]=0):(ee.toArray(E.__data,Y),Y+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,R,E.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}(u),s[u.id]=v)},dispose:function(){for(let u in n)r.deleteBuffer(n[u]);a=[],n={},s={}}}}var Yo=class{constructor(e={}){let{canvas:t=T_(),context:i=null,depth:n=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e,m;if(this.isWebGLRenderer=!0,i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let f=new Uint32Array(4),v=new Int32Array(4),g=null,y=null,x=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Xt,this.toneMapping=0,this.toneMappingExposure=1;let S=this,P=!1,C=0,O=0,F=null,E=-1,R=null,j=new Tt,Y=new Tt,K=null,ee=new Ae(0),ne=0,oe=t.width,fe=t.height,me=1,Se=null,Be=null,re=new Tt(0,0,oe,fe),_e=new Tt(0,0,oe,fe),Ie=!1,Ne=new Ls,Ee=!1,U=!1,N=new Pe,W=new Pe,G=new T,B=new Tt,H={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},L=!1;function z(){return F===null?me:1}let q,de,X,ce,he,ue,we,Ce,De,qe,st,it,Fe,nt,$e,wt,ve,tt,gt,Li,sn,mi,pi,an,Z=i;function Ii(I,$){return t.getContext(I,$)}try{let I={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Sn}`),t.addEventListener("webglcontextlost",_t,!1),t.addEventListener("webglcontextrestored",Ve,!1),t.addEventListener("webglcontextcreationerror",Ln,!1),Z===null){let $="webgl2";if(Z=Ii($,I),Z===null)throw Ii($)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(I){throw console.error("THREE.WebGLRenderer: "+I.message),I}function Pn(){q=new Z_(Z),q.init(),mi=new hv(Z,q),de=new j_(Z,q,e,mi),X=new lv(Z,q),de.reverseDepthBuffer&&d&&X.buffers.depth.setReversed(!0),ce=new J_(Z),he=new J0,ue=new cv(Z,q,X,he,de,mi,ce),we=new q_(S),Ce=new Y_(S),De=new V_(Z),pi=new G_(Z,De),qe=new $_(Z,De,ce,pi),st=new e0(Z,qe,De,ce),gt=new Q_(Z,de,ue),wt=new X_(he),it=new K0(S,we,Ce,q,de,pi,wt),Fe=new mv(S,he),nt=new ev,$e=new sv(q),tt=new H_(S,we,Ce,X,st,m,l),ve=new av(S,st,de),an=new pv(Z,ce,de,X),Li=new W_(Z,q,ce),sn=new K_(Z,q,ce),ce.programs=it.programs,S.capabilities=de,S.extensions=q,S.properties=he,S.renderLists=nt,S.shadowMap=ve,S.state=X,S.info=ce}Pn();let Ot=new Ph(S,Z);function _t(I){I.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function Ve(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;let I=ce.autoReset,$=ve.enabled,J=ve.autoUpdate,le=ve.needsUpdate,Q=ve.type;Pn(),ce.autoReset=I,ve.enabled=$,ve.autoUpdate=J,ve.needsUpdate=le,ve.type=Q}function Ln(I){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",I.statusMessage)}function Ni(I){let $=I.target;$.removeEventListener("dispose",Ni),function(J){(function(le){let Q=he.get(le).programs;Q!==void 0&&(Q.forEach(function(ge){it.releaseProgram(ge)}),le.isShaderMaterial&&it.releaseShaderCache(le))})(J),he.remove(J)}($)}function Sr(I,$,J){I.transparent===!0&&I.side===2&&I.forceSinglePass===!1?(I.side=1,I.needsUpdate=!0,Wt(I,$,J),I.side=0,I.needsUpdate=!0,Wt(I,$,J),I.side=2):Wt(I,$,J)}this.xr=Ot,this.getContext=function(){return Z},this.getContextAttributes=function(){return Z.getContextAttributes()},this.forceContextLoss=function(){let I=q.get("WEBGL_lose_context");I&&I.loseContext()},this.forceContextRestore=function(){let I=q.get("WEBGL_lose_context");I&&I.restoreContext()},this.getPixelRatio=function(){return me},this.setPixelRatio=function(I){I!==void 0&&(me=I,this.setSize(oe,fe,!1))},this.getSize=function(I){return I.set(oe,fe)},this.setSize=function(I,$,J=!0){Ot.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(oe=I,fe=$,t.width=Math.floor(I*me),t.height=Math.floor($*me),J===!0&&(t.style.width=I+"px",t.style.height=$+"px"),this.setViewport(0,0,I,$))},this.getDrawingBufferSize=function(I){return I.set(oe*me,fe*me).floor()},this.setDrawingBufferSize=function(I,$,J){oe=I,fe=$,me=J,t.width=Math.floor(I*J),t.height=Math.floor($*J),this.setViewport(0,0,I,$)},this.getCurrentViewport=function(I){return I.copy(j)},this.getViewport=function(I){return I.copy(re)},this.setViewport=function(I,$,J,le){I.isVector4?re.set(I.x,I.y,I.z,I.w):re.set(I,$,J,le),X.viewport(j.copy(re).multiplyScalar(me).round())},this.getScissor=function(I){return I.copy(_e)},this.setScissor=function(I,$,J,le){I.isVector4?_e.set(I.x,I.y,I.z,I.w):_e.set(I,$,J,le),X.scissor(Y.copy(_e).multiplyScalar(me).round())},this.getScissorTest=function(){return Ie},this.setScissorTest=function(I){X.setScissorTest(Ie=I)},this.setOpaqueSort=function(I){Se=I},this.setTransparentSort=function(I){Be=I},this.getClearColor=function(I){return I.copy(tt.getClearColor())},this.setClearColor=function(){tt.setClearColor.apply(tt,arguments)},this.getClearAlpha=function(){return tt.getClearAlpha()},this.setClearAlpha=function(){tt.setClearAlpha.apply(tt,arguments)},this.clear=function(I=!0,$=!0,J=!0){let le=0;if(I){let Q=!1;if(F!==null){let ge=F.texture.format;Q=ge===yu||ge===vu||ge===_u}if(Q){let ge=F.texture.type,Re=ge===cr||ge===zr||ge===_a||ge===ws||ge===pu||ge===fu,Ue=tt.getClearColor(),ye=tt.getClearAlpha(),Ke=Ue.r,Je=Ue.g,je=Ue.b;Re?(f[0]=Ke,f[1]=Je,f[2]=je,f[3]=ye,Z.clearBufferuiv(Z.COLOR,0,f)):(v[0]=Ke,v[1]=Je,v[2]=je,v[3]=ye,Z.clearBufferiv(Z.COLOR,0,v))}else le|=Z.COLOR_BUFFER_BIT}$&&(le|=Z.DEPTH_BUFFER_BIT),J&&(le|=Z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z.clear(le)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",_t,!1),t.removeEventListener("webglcontextrestored",Ve,!1),t.removeEventListener("webglcontextcreationerror",Ln,!1),nt.dispose(),$e.dispose(),he.dispose(),we.dispose(),Ce.dispose(),st.dispose(),pi.dispose(),an.dispose(),it.dispose(),Ot.dispose(),Ot.removeEventListener("sessionstart",ae),Ot.removeEventListener("sessionend",fi),Bt.stop()},this.renderBufferDirect=function(I,$,J,le,Q,ge){$===null&&($=H);let Re=Q.isMesh&&Q.matrixWorld.determinant()<0,Ue=function(ut,si,Qt,rt,Ye){si.isScene!==!0&&(si=H),ue.resetTextureUnits();let Mi=si.fog,Nn=rt.isMeshStandardMaterial?si.environment:null,on=F===null?S.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:xi,zi=(rt.isMeshStandardMaterial?Ce:we).get(rt.envMap||Nn),Tr=rt.vertexColors===!0&&!!Qt.attributes.color&&Qt.attributes.color.itemSize===4,ze=!!Qt.attributes.tangent&&(!!rt.normalMap||rt.anisotropy>0),Er=!!Qt.morphAttributes.position,ki=!!Qt.morphAttributes.normal,js=!!Qt.morphAttributes.color,Ar=0;rt.toneMapped&&(F!==null&&F.isXRRenderTarget!==!0||(Ar=S.toneMapping));let Hi=Qt.morphAttributes.position||Qt.morphAttributes.normal||Qt.morphAttributes.color,Xs=Hi!==void 0?Hi.length:0,lt=he.get(rt),Za=y.state.lights;if(Ee===!0&&(U===!0||ut!==R)){let Ri=ut===R&&rt.id===E;wt.setState(rt,ut,Ri)}let bt=!1;rt.version===lt.__version?lt.needsLights&&lt.lightsStateVersion!==Za.state.version||lt.outputColorSpace!==on||Ye.isBatchedMesh&&lt.batching===!1?bt=!0:Ye.isBatchedMesh||lt.batching!==!0?Ye.isBatchedMesh&&lt.batchingColor===!0&&Ye.colorTexture===null||Ye.isBatchedMesh&&lt.batchingColor===!1&&Ye.colorTexture!==null||Ye.isInstancedMesh&&lt.instancing===!1?bt=!0:Ye.isInstancedMesh||lt.instancing!==!0?Ye.isSkinnedMesh&&lt.skinning===!1?bt=!0:Ye.isSkinnedMesh||lt.skinning!==!0?Ye.isInstancedMesh&&lt.instancingColor===!0&&Ye.instanceColor===null||Ye.isInstancedMesh&&lt.instancingColor===!1&&Ye.instanceColor!==null||Ye.isInstancedMesh&&lt.instancingMorph===!0&&Ye.morphTexture===null||Ye.isInstancedMesh&&lt.instancingMorph===!1&&Ye.morphTexture!==null||lt.envMap!==zi||rt.fog===!0&&lt.fog!==Mi?bt=!0:lt.numClippingPlanes===void 0||lt.numClippingPlanes===wt.numPlanes&&lt.numIntersection===wt.numIntersection?(lt.vertexAlphas!==Tr||lt.vertexTangents!==ze||lt.morphTargets!==Er||lt.morphNormals!==ki||lt.morphColors!==js||lt.toneMapping!==Ar||lt.morphTargetsCount!==Xs)&&(bt=!0):bt=!0:bt=!0:bt=!0:bt=!0:(bt=!0,lt.__version=rt.version);let vn=lt.currentProgram;bt===!0&&(vn=Wt(rt,si,Ye));let $a=!1,Rr=!1,qs=!1,Vt=vn.getUniforms(),yn=lt.uniforms;if(X.useProgram(vn.program)&&($a=!0,Rr=!0,qs=!0),rt.id!==E&&(E=rt.id,Rr=!0),$a||R!==ut){X.buffers.depth.getReversed()?(N.copy(ut.projectionMatrix),function(xn){let kt=xn.elements;kt[2]=.5*kt[2]+.5*kt[3],kt[6]=.5*kt[6]+.5*kt[7],kt[10]=.5*kt[10]+.5*kt[11],kt[14]=.5*kt[14]+.5*kt[15]}(N),function(xn){let kt=xn.elements;kt[11]===-1?(kt[10]=-kt[10]-1,kt[14]=-kt[14]):(kt[10]=-kt[10],kt[14]=1-kt[14])}(N),Vt.setValue(Z,"projectionMatrix",N)):Vt.setValue(Z,"projectionMatrix",ut.projectionMatrix),Vt.setValue(Z,"viewMatrix",ut.matrixWorldInverse);let Ri=Vt.map.cameraPosition;Ri!==void 0&&Ri.setValue(Z,G.setFromMatrixPosition(ut.matrixWorld)),de.logarithmicDepthBuffer&&Vt.setValue(Z,"logDepthBufFC",2/(Math.log(ut.far+1)/Math.LN2)),(rt.isMeshPhongMaterial||rt.isMeshToonMaterial||rt.isMeshLambertMaterial||rt.isMeshBasicMaterial||rt.isMeshStandardMaterial||rt.isShaderMaterial)&&Vt.setValue(Z,"isOrthographic",ut.isOrthographicCamera===!0),R!==ut&&(R=ut,Rr=!0,qs=!0)}if(Ye.isSkinnedMesh){Vt.setOptional(Z,Ye,"bindMatrix"),Vt.setOptional(Z,Ye,"bindMatrixInverse");let Ri=Ye.skeleton;Ri&&(Ri.boneTexture===null&&Ri.computeBoneTexture(),Vt.setValue(Z,"boneTexture",Ri.boneTexture,ue))}Ye.isBatchedMesh&&(Vt.setOptional(Z,Ye,"batchingTexture"),Vt.setValue(Z,"batchingTexture",Ye._matricesTexture,ue),Vt.setOptional(Z,Ye,"batchingIdTexture"),Vt.setValue(Z,"batchingIdTexture",Ye._indirectTexture,ue),Vt.setOptional(Z,Ye,"batchingColorTexture"),Ye._colorsTexture!==null&&Vt.setValue(Z,"batchingColorTexture",Ye._colorsTexture,ue));let Ys=Qt.morphAttributes;Ys.position===void 0&&Ys.normal===void 0&&Ys.color===void 0||gt.update(Ye,Qt,vn),(Rr||lt.receiveShadow!==Ye.receiveShadow)&&(lt.receiveShadow=Ye.receiveShadow,Vt.setValue(Z,"receiveShadow",Ye.receiveShadow)),rt.isMeshGouraudMaterial&&rt.envMap!==null&&(yn.envMap.value=zi,yn.flipEnvMap.value=zi.isCubeTexture&&zi.isRenderTargetTexture===!1?-1:1),rt.isMeshStandardMaterial&&rt.envMap===null&&si.environment!==null&&(yn.envMapIntensity.value=si.environmentIntensity),Rr&&(Vt.setValue(Z,"toneMappingExposure",S.toneMappingExposure),lt.needsLights&&(Ui=qs,(Gi=yn).ambientLightColor.needsUpdate=Ui,Gi.lightProbe.needsUpdate=Ui,Gi.directionalLights.needsUpdate=Ui,Gi.directionalLightShadows.needsUpdate=Ui,Gi.pointLights.needsUpdate=Ui,Gi.pointLightShadows.needsUpdate=Ui,Gi.spotLights.needsUpdate=Ui,Gi.spotLightShadows.needsUpdate=Ui,Gi.rectAreaLights.needsUpdate=Ui,Gi.hemisphereLights.needsUpdate=Ui),Mi&&rt.fog===!0&&Fe.refreshFogUniforms(yn,Mi),Fe.refreshMaterialUniforms(yn,rt,me,fe,y.state.transmissionRenderTarget[ut.id]),Ms.upload(Z,Vi(lt),yn,ue));var Gi,Ui;if(rt.isShaderMaterial&&rt.uniformsNeedUpdate===!0&&(Ms.upload(Z,Vi(lt),yn,ue),rt.uniformsNeedUpdate=!1),rt.isSpriteMaterial&&Vt.setValue(Z,"center",Ye.center),Vt.setValue(Z,"modelViewMatrix",Ye.modelViewMatrix),Vt.setValue(Z,"normalMatrix",Ye.normalMatrix),Vt.setValue(Z,"modelMatrix",Ye.matrixWorld),rt.isShaderMaterial||rt.isRawShaderMaterial){let Ri=rt.uniformsGroups;for(let xn=0,kt=Ri.length;xn<kt;xn++){let Ka=Ri[xn];an.update(Ka,vn),an.bind(Ka,vn)}}return vn}(I,$,J,le,Q);X.setMaterial(le,Re);let ye=J.index,Ke=1;if(le.wireframe===!0){if(ye=qe.getWireframeAttribute(J),ye===void 0)return;Ke=2}let Je=J.drawRange,je=J.attributes.position,ot=Je.start*Ke,Dt=(Je.start+Je.count)*Ke;ge!==null&&(ot=Math.max(ot,ge.start*Ke),Dt=Math.min(Dt,(ge.start+ge.count)*Ke)),ye!==null?(ot=Math.max(ot,0),Dt=Math.min(Dt,ye.count)):je!=null&&(ot=Math.max(ot,0),Dt=Math.min(Dt,je.count));let Ct=Dt-ot;if(Ct<0||Ct===1/0)return;let $t;pi.setup(Q,le,Ue,J,ye);let It=Li;if(ye!==null&&($t=De.get(ye),It=sn,It.setIndex($t)),Q.isMesh)le.wireframe===!0?(X.setLineWidth(le.wireframeLinewidth*z()),It.setMode(Z.LINES)):It.setMode(Z.TRIANGLES);else if(Q.isLine){let ut=le.linewidth;ut===void 0&&(ut=1),X.setLineWidth(ut*z()),Q.isLineSegments?It.setMode(Z.LINES):Q.isLineLoop?It.setMode(Z.LINE_LOOP):It.setMode(Z.LINE_STRIP)}else Q.isPoints?It.setMode(Z.POINTS):Q.isSprite&&It.setMode(Z.TRIANGLES);if(Q.isBatchedMesh)if(Q._multiDrawInstances!==null)It.renderMultiDrawInstances(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount,Q._multiDrawInstances);else if(q.get("WEBGL_multi_draw"))It.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{let ut=Q._multiDrawStarts,si=Q._multiDrawCounts,Qt=Q._multiDrawCount,rt=ye?De.get(ye).bytesPerElement:1,Ye=he.get(le).currentProgram.getUniforms();for(let Mi=0;Mi<Qt;Mi++)Ye.setValue(Z,"_gl_DrawID",Mi),It.render(ut[Mi]/rt,si[Mi])}else if(Q.isInstancedMesh)It.renderInstances(ot,Ct,Q.count);else if(J.isInstancedBufferGeometry){let ut=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,si=Math.min(J.instanceCount,ut);It.renderInstances(ot,Ct,si)}else It.render(ot,Ct)},this.compile=function(I,$,J=null){J===null&&(J=I),y=$e.get(J),y.init($),b.push(y),J.traverseVisible(function(Q){Q.isLight&&Q.layers.test($.layers)&&(y.pushLight(Q),Q.castShadow&&y.pushShadow(Q))}),I!==J&&I.traverseVisible(function(Q){Q.isLight&&Q.layers.test($.layers)&&(y.pushLight(Q),Q.castShadow&&y.pushShadow(Q))}),y.setupLights();let le=new Set;return I.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;let ge=Q.material;if(ge)if(Array.isArray(ge))for(let Re=0;Re<ge.length;Re++){let Ue=ge[Re];Sr(Ue,J,Q),le.add(Ue)}else Sr(ge,J,Q),le.add(ge)}),b.pop(),y=null,le},this.compileAsync=function(I,$,J=null){let le=this.compile(I,$,J);return new Promise(Q=>{function ge(){le.forEach(function(Re){he.get(Re).currentProgram.isReady()&&le.delete(Re)}),le.size!==0?setTimeout(ge,10):Q(I)}q.get("KHR_parallel_shader_compile")!==null?ge():setTimeout(ge,10)})};let Zt=null;function ae(){Bt.stop()}function fi(){Bt.start()}let Bt=new Pp;function hi(I,$,J,le){if(I.visible===!1)return;if(I.layers.test($.layers)){if(I.isGroup)J=I.renderOrder;else if(I.isLOD)I.autoUpdate===!0&&I.update($);else if(I.isLight)y.pushLight(I),I.castShadow&&y.pushShadow(I);else if(I.isSprite){if(!I.frustumCulled||Ne.intersectsSprite(I)){le&&B.setFromMatrixPosition(I.matrixWorld).applyMatrix4(W);let ge=st.update(I),Re=I.material;Re.visible&&g.push(I,ge,Re,J,B.z,null)}}else if((I.isMesh||I.isLine||I.isPoints)&&(!I.frustumCulled||Ne.intersectsObject(I))){let ge=st.update(I),Re=I.material;if(le&&(I.boundingSphere!==void 0?(I.boundingSphere===null&&I.computeBoundingSphere(),B.copy(I.boundingSphere.center)):(ge.boundingSphere===null&&ge.computeBoundingSphere(),B.copy(ge.boundingSphere.center)),B.applyMatrix4(I.matrixWorld).applyMatrix4(W)),Array.isArray(Re)){let Ue=ge.groups;for(let ye=0,Ke=Ue.length;ye<Ke;ye++){let Je=Ue[ye],je=Re[Je.materialIndex];je&&je.visible&&g.push(I,ge,je,J,B.z,Je)}}else Re.visible&&g.push(I,ge,Re,J,B.z,null)}}let Q=I.children;for(let ge=0,Re=Q.length;ge<Re;ge++)hi(Q[ge],$,J,le)}function wr(I,$,J,le){let Q=I.opaque,ge=I.transmissive,Re=I.transparent;y.setupLightsView(J),Ee===!0&&wt.setGlobalState(S.clippingPlanes,J),le&&X.viewport(j.copy(le)),Q.length>0&&ui(Q,$,J),ge.length>0&&ui(ge,$,J),Re.length>0&&ui(Re,$,J),X.buffers.depth.setTest(!0),X.buffers.depth.setMask(!0),X.buffers.color.setMask(!0),X.setPolygonOffset(!1)}function Yt(I,$,J,le){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;y.state.transmissionRenderTarget[le.id]===void 0&&(y.state.transmissionRenderTarget[le.id]=new Xn(1,1,{generateMipmaps:!0,type:q.has("EXT_color_buffer_half_float")||q.has("EXT_color_buffer_float")?Ua:cr,minFilter:Hn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:pt.workingColorSpace}));let Q=y.state.transmissionRenderTarget[le.id],ge=le.viewport||j;Q.setSize(ge.z,ge.w);let Re=S.getRenderTarget();S.setRenderTarget(Q),S.getClearColor(ee),ne=S.getClearAlpha(),ne<1&&S.setClearColor(16777215,.5),S.clear(),L&&tt.render(J);let Ue=S.toneMapping;S.toneMapping=0;let ye=le.viewport;if(le.viewport!==void 0&&(le.viewport=void 0),y.setupLightsView(le),Ee===!0&&wt.setGlobalState(S.clippingPlanes,le),ui(I,J,le),ue.updateMultisampleRenderTarget(Q),ue.updateRenderTargetMipmap(Q),q.has("WEBGL_multisampled_render_to_texture")===!1){let Ke=!1;for(let Je=0,je=$.length;Je<je;Je++){let ot=$[Je],Dt=ot.object,Ct=ot.geometry,$t=ot.material,It=ot.group;if($t.side===2&&Dt.layers.test(le.layers)){let ut=$t.side;$t.side=1,$t.needsUpdate=!0,In(Dt,J,le,Ct,$t,It),$t.side=ut,$t.needsUpdate=!0,Ke=!0}}Ke===!0&&(ue.updateMultisampleRenderTarget(Q),ue.updateRenderTargetMipmap(Q))}S.setRenderTarget(Re),S.setClearColor(ee,ne),ye!==void 0&&(le.viewport=ye),S.toneMapping=Ue}function ui(I,$,J){let le=$.isScene===!0?$.overrideMaterial:null;for(let Q=0,ge=I.length;Q<ge;Q++){let Re=I[Q],Ue=Re.object,ye=Re.geometry,Ke=le===null?Re.material:le,Je=Re.group;Ue.layers.test(J.layers)&&In(Ue,$,J,ye,Ke,Je)}}function In(I,$,J,le,Q,ge){I.onBeforeRender(S,$,J,le,Q,ge),I.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,I.matrixWorld),I.normalMatrix.getNormalMatrix(I.modelViewMatrix),Q.onBeforeRender(S,$,J,le,I,ge),Q.transparent===!0&&Q.side===2&&Q.forceSinglePass===!1?(Q.side=1,Q.needsUpdate=!0,S.renderBufferDirect(J,$,le,Q,I,ge),Q.side=0,Q.needsUpdate=!0,S.renderBufferDirect(J,$,le,Q,I,ge),Q.side=2):S.renderBufferDirect(J,$,le,Q,I,ge),I.onAfterRender(S,$,J,le,Q,ge)}function Wt(I,$,J){$.isScene!==!0&&($=H);let le=he.get(I),Q=y.state.lights,ge=y.state.shadowsArray,Re=Q.state.version,Ue=it.getParameters(I,Q.state,ge,$,J),ye=it.getProgramCacheKey(Ue),Ke=le.programs;le.environment=I.isMeshStandardMaterial?$.environment:null,le.fog=$.fog,le.envMap=(I.isMeshStandardMaterial?Ce:we).get(I.envMap||le.environment),le.envMapRotation=le.environment!==null&&I.envMap===null?$.environmentRotation:I.envMapRotation,Ke===void 0&&(I.addEventListener("dispose",Ni),Ke=new Map,le.programs=Ke);let Je=Ke.get(ye);if(Je!==void 0){if(le.currentProgram===Je&&le.lightsStateVersion===Re)return gi(I,Ue),Je}else Ue.uniforms=it.getUniforms(I),I.onBeforeCompile(Ue,S),Je=it.acquireProgram(Ue,ye),Ke.set(ye,Je),le.uniforms=Ue.uniforms;let je=le.uniforms;return(I.isShaderMaterial||I.isRawShaderMaterial)&&I.clipping!==!0||(je.clippingPlanes=wt.uniform),gi(I,Ue),le.needsLights=function(ot){return ot.isMeshLambertMaterial||ot.isMeshToonMaterial||ot.isMeshPhongMaterial||ot.isMeshStandardMaterial||ot.isShadowMaterial||ot.isShaderMaterial&&ot.lights===!0}(I),le.lightsStateVersion=Re,le.needsLights&&(je.ambientLightColor.value=Q.state.ambient,je.lightProbe.value=Q.state.probe,je.directionalLights.value=Q.state.directional,je.directionalLightShadows.value=Q.state.directionalShadow,je.spotLights.value=Q.state.spot,je.spotLightShadows.value=Q.state.spotShadow,je.rectAreaLights.value=Q.state.rectArea,je.ltc_1.value=Q.state.rectAreaLTC1,je.ltc_2.value=Q.state.rectAreaLTC2,je.pointLights.value=Q.state.point,je.pointLightShadows.value=Q.state.pointShadow,je.hemisphereLights.value=Q.state.hemi,je.directionalShadowMap.value=Q.state.directionalShadowMap,je.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,je.spotShadowMap.value=Q.state.spotShadowMap,je.spotLightMatrix.value=Q.state.spotLightMatrix,je.spotLightMap.value=Q.state.spotLightMap,je.pointShadowMap.value=Q.state.pointShadowMap,je.pointShadowMatrix.value=Q.state.pointShadowMatrix),le.currentProgram=Je,le.uniformsList=null,Je}function Vi(I){if(I.uniformsList===null){let $=I.currentProgram.getUniforms();I.uniformsList=Ms.seqWithValue($.seq,I.uniforms)}return I.uniformsList}function gi(I,$){let J=he.get(I);J.outputColorSpace=$.outputColorSpace,J.batching=$.batching,J.batchingColor=$.batchingColor,J.instancing=$.instancing,J.instancingColor=$.instancingColor,J.instancingMorph=$.instancingMorph,J.skinning=$.skinning,J.morphTargets=$.morphTargets,J.morphNormals=$.morphNormals,J.morphColors=$.morphColors,J.morphTargetsCount=$.morphTargetsCount,J.numClippingPlanes=$.numClippingPlanes,J.numIntersection=$.numClipIntersection,J.vertexAlphas=$.vertexAlphas,J.vertexTangents=$.vertexTangents,J.toneMapping=$.toneMapping}Bt.setAnimationLoop(function(I){Zt&&Zt(I)}),typeof self<"u"&&Bt.setContext(self),this.setAnimationLoop=function(I){Zt=I,Ot.setAnimationLoop(I),I===null?Bt.stop():Bt.start()},Ot.addEventListener("sessionstart",ae),Ot.addEventListener("sessionend",fi),this.render=function(I,$){if($!==void 0&&$.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(P===!0)return;if(I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),$.parent===null&&$.matrixWorldAutoUpdate===!0&&$.updateMatrixWorld(),Ot.enabled===!0&&Ot.isPresenting===!0&&(Ot.cameraAutoUpdate===!0&&Ot.updateCamera($),$=Ot.getCamera()),I.isScene===!0&&I.onBeforeRender(S,I,$,F),y=$e.get(I,b.length),y.init($),b.push(y),W.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),Ne.setFromProjectionMatrix(W),U=this.localClippingEnabled,Ee=wt.init(this.clippingPlanes,U),g=nt.get(I,x.length),g.init(),x.push(g),Ot.enabled===!0&&Ot.isPresenting===!0){let ge=S.xr.getDepthSensingMesh();ge!==null&&hi(ge,$,-1/0,S.sortObjects)}hi(I,$,0,S.sortObjects),g.finish(),S.sortObjects===!0&&g.sort(Se,Be),L=Ot.enabled===!1||Ot.isPresenting===!1||Ot.hasDepthSensing()===!1,L&&tt.addToRenderList(g,I),this.info.render.frame++,Ee===!0&&wt.beginShadows();let J=y.state.shadowsArray;ve.render(J,I,$),Ee===!0&&wt.endShadows(),this.info.autoReset===!0&&this.info.reset();let le=g.opaque,Q=g.transmissive;if(y.setupLights(),$.isArrayCamera){let ge=$.cameras;if(Q.length>0)for(let Re=0,Ue=ge.length;Re<Ue;Re++)Yt(le,Q,I,ge[Re]);L&&tt.render(I);for(let Re=0,Ue=ge.length;Re<Ue;Re++){let ye=ge[Re];wr(g,I,ye,ye.viewport)}}else Q.length>0&&Yt(le,Q,I,$),L&&tt.render(I),wr(g,I,$);F!==null&&(ue.updateMultisampleRenderTarget(F),ue.updateRenderTargetMipmap(F)),I.isScene===!0&&I.onAfterRender(S,I,$),pi.resetDefaultState(),E=-1,R=null,b.pop(),b.length>0?(y=b[b.length-1],Ee===!0&&wt.setGlobalState(S.clippingPlanes,y.state.camera)):y=null,x.pop(),g=x.length>0?x[x.length-1]:null},this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return O},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(I,$,J){he.get(I.texture).__webglTexture=$,he.get(I.depthTexture).__webglTexture=J;let le=he.get(I);le.__hasExternalTextures=!0,le.__autoAllocateDepthBuffer=J===void 0,le.__autoAllocateDepthBuffer||q.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),le.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(I,$){let J=he.get(I);J.__webglFramebuffer=$,J.__useDefaultFramebuffer=$===void 0},this.setRenderTarget=function(I,$=0,J=0){F=I,C=$,O=J;let le=!0,Q=null,ge=!1,Re=!1;if(I){let Ue=he.get(I);if(Ue.__useDefaultFramebuffer!==void 0)X.bindFramebuffer(Z.FRAMEBUFFER,null),le=!1;else if(Ue.__webglFramebuffer===void 0)ue.setupRenderTarget(I);else if(Ue.__hasExternalTextures)ue.rebindTextures(I,he.get(I.texture).__webglTexture,he.get(I.depthTexture).__webglTexture);else if(I.depthBuffer){let Je=I.depthTexture;if(Ue.__boundDepthTexture!==Je){if(Je!==null&&he.has(Je)&&(I.width!==Je.image.width||I.height!==Je.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");ue.setupDepthRenderbuffer(I)}}let ye=I.texture;(ye.isData3DTexture||ye.isDataArrayTexture||ye.isCompressedArrayTexture)&&(Re=!0);let Ke=he.get(I).__webglFramebuffer;I.isWebGLCubeRenderTarget?(Q=Array.isArray(Ke[$])?Ke[$][J]:Ke[$],ge=!0):Q=I.samples>0&&ue.useMultisampledRTT(I)===!1?he.get(I).__webglMultisampledFramebuffer:Array.isArray(Ke)?Ke[J]:Ke,j.copy(I.viewport),Y.copy(I.scissor),K=I.scissorTest}else j.copy(re).multiplyScalar(me).floor(),Y.copy(_e).multiplyScalar(me).floor(),K=Ie;if(X.bindFramebuffer(Z.FRAMEBUFFER,Q)&&le&&X.drawBuffers(I,Q),X.viewport(j),X.scissor(Y),X.setScissorTest(K),ge){let Ue=he.get(I.texture);Z.framebufferTexture2D(Z.FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Z.TEXTURE_CUBE_MAP_POSITIVE_X+$,Ue.__webglTexture,J)}else if(Re){let Ue=he.get(I.texture),ye=$||0;Z.framebufferTextureLayer(Z.FRAMEBUFFER,Z.COLOR_ATTACHMENT0,Ue.__webglTexture,J||0,ye)}E=-1},this.readRenderTargetPixels=function(I,$,J,le,Q,ge,Re){if(!I||!I.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ue=he.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Re!==void 0&&(Ue=Ue[Re]),Ue){X.bindFramebuffer(Z.FRAMEBUFFER,Ue);try{let ye=I.texture,Ke=ye.format,Je=ye.type;if(!de.textureFormatReadable(Ke))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");if(!de.textureTypeReadable(Je))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");$>=0&&$<=I.width-le&&J>=0&&J<=I.height-Q&&Z.readPixels($,J,le,Q,mi.convert(Ke),mi.convert(Je),ge)}finally{let ye=F!==null?he.get(F).__webglFramebuffer:null;X.bindFramebuffer(Z.FRAMEBUFFER,ye)}}},this.readRenderTargetPixelsAsync=async function(I,$,J,le,Q,ge,Re){if(!I||!I.isWebGLRenderTarget)throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ue=he.get(I).__webglFramebuffer;if(I.isWebGLCubeRenderTarget&&Re!==void 0&&(Ue=Ue[Re]),Ue){let ye=I.texture,Ke=ye.format,Je=ye.type;if(!de.textureFormatReadable(Ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!de.textureTypeReadable(Je))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if($>=0&&$<=I.width-le&&J>=0&&J<=I.height-Q){X.bindFramebuffer(Z.FRAMEBUFFER,Ue);let je=Z.createBuffer();Z.bindBuffer(Z.PIXEL_PACK_BUFFER,je),Z.bufferData(Z.PIXEL_PACK_BUFFER,ge.byteLength,Z.STREAM_READ),Z.readPixels($,J,le,Q,mi.convert(Ke),mi.convert(Je),0);let ot=F!==null?he.get(F).__webglFramebuffer:null;X.bindFramebuffer(Z.FRAMEBUFFER,ot);let Dt=Z.fenceSync(Z.SYNC_GPU_COMMANDS_COMPLETE,0);return Z.flush(),await function(Ct,$t,It){return new Promise(function(ut,si){setTimeout(function Qt(){switch(Ct.clientWaitSync($t,Ct.SYNC_FLUSH_COMMANDS_BIT,0)){case Ct.WAIT_FAILED:si();break;case Ct.TIMEOUT_EXPIRED:setTimeout(Qt,It);break;default:ut()}},It)})}(Z,Dt,4),Z.bindBuffer(Z.PIXEL_PACK_BUFFER,je),Z.getBufferSubData(Z.PIXEL_PACK_BUFFER,0,ge),Z.deleteBuffer(je),Z.deleteSync(Dt),ge}throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(I,$=null,J=0){I.isTexture!==!0&&(ha("WebGLRenderer: copyFramebufferToTexture function signature has changed."),$=arguments[0]||null,I=arguments[1]);let le=Math.pow(2,-J),Q=Math.floor(I.image.width*le),ge=Math.floor(I.image.height*le),Re=$!==null?$.x:0,Ue=$!==null?$.y:0;ue.setTexture2D(I,0),Z.copyTexSubImage2D(Z.TEXTURE_2D,J,0,0,Re,Ue,Q,ge),X.unbindTexture()},this.copyTextureToTexture=function(I,$,J=null,le=null,Q=0){let ge,Re,Ue,ye,Ke,Je,je,ot,Dt;I.isTexture!==!0&&(ha("WebGLRenderer: copyTextureToTexture function signature has changed."),le=arguments[0]||null,I=arguments[1],$=arguments[2],Q=arguments[3]||0,J=null);let Ct=I.isCompressedTexture?I.mipmaps[Q]:I.image;J!==null?(ge=J.max.x-J.min.x,Re=J.max.y-J.min.y,Ue=J.isBox3?J.max.z-J.min.z:1,ye=J.min.x,Ke=J.min.y,Je=J.isBox3?J.min.z:0):(ge=Ct.width,Re=Ct.height,Ue=Ct.depth||1,ye=0,Ke=0,Je=0),le!==null?(je=le.x,ot=le.y,Dt=le.z):(je=0,ot=0,Dt=0);let $t=mi.convert($.format),It=mi.convert($.type),ut;$.isData3DTexture?(ue.setTexture3D($,0),ut=Z.TEXTURE_3D):$.isDataArrayTexture||$.isCompressedArrayTexture?(ue.setTexture2DArray($,0),ut=Z.TEXTURE_2D_ARRAY):(ue.setTexture2D($,0),ut=Z.TEXTURE_2D),Z.pixelStorei(Z.UNPACK_FLIP_Y_WEBGL,$.flipY),Z.pixelStorei(Z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),Z.pixelStorei(Z.UNPACK_ALIGNMENT,$.unpackAlignment);let si=Z.getParameter(Z.UNPACK_ROW_LENGTH),Qt=Z.getParameter(Z.UNPACK_IMAGE_HEIGHT),rt=Z.getParameter(Z.UNPACK_SKIP_PIXELS),Ye=Z.getParameter(Z.UNPACK_SKIP_ROWS),Mi=Z.getParameter(Z.UNPACK_SKIP_IMAGES);Z.pixelStorei(Z.UNPACK_ROW_LENGTH,Ct.width),Z.pixelStorei(Z.UNPACK_IMAGE_HEIGHT,Ct.height),Z.pixelStorei(Z.UNPACK_SKIP_PIXELS,ye),Z.pixelStorei(Z.UNPACK_SKIP_ROWS,Ke),Z.pixelStorei(Z.UNPACK_SKIP_IMAGES,Je);let Nn=I.isDataArrayTexture||I.isData3DTexture,on=$.isDataArrayTexture||$.isData3DTexture;if(I.isRenderTargetTexture||I.isDepthTexture){let zi=he.get(I),Tr=he.get($),ze=he.get(zi.__renderTarget),Er=he.get(Tr.__renderTarget);X.bindFramebuffer(Z.READ_FRAMEBUFFER,ze.__webglFramebuffer),X.bindFramebuffer(Z.DRAW_FRAMEBUFFER,Er.__webglFramebuffer);for(let ki=0;ki<Ue;ki++)Nn&&Z.framebufferTextureLayer(Z.READ_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,he.get(I).__webglTexture,Q,Je+ki),I.isDepthTexture?(on&&Z.framebufferTextureLayer(Z.DRAW_FRAMEBUFFER,Z.COLOR_ATTACHMENT0,he.get($).__webglTexture,Q,Dt+ki),Z.blitFramebuffer(ye,Ke,ge,Re,je,ot,ge,Re,Z.DEPTH_BUFFER_BIT,Z.NEAREST)):on?Z.copyTexSubImage3D(ut,Q,je,ot,Dt+ki,ye,Ke,ge,Re):Z.copyTexSubImage2D(ut,Q,je,ot,Dt+ki,ye,Ke,ge,Re);X.bindFramebuffer(Z.READ_FRAMEBUFFER,null),X.bindFramebuffer(Z.DRAW_FRAMEBUFFER,null)}else on?I.isDataTexture||I.isData3DTexture?Z.texSubImage3D(ut,Q,je,ot,Dt,ge,Re,Ue,$t,It,Ct.data):$.isCompressedArrayTexture?Z.compressedTexSubImage3D(ut,Q,je,ot,Dt,ge,Re,Ue,$t,Ct.data):Z.texSubImage3D(ut,Q,je,ot,Dt,ge,Re,Ue,$t,It,Ct):I.isDataTexture?Z.texSubImage2D(Z.TEXTURE_2D,Q,je,ot,ge,Re,$t,It,Ct.data):I.isCompressedTexture?Z.compressedTexSubImage2D(Z.TEXTURE_2D,Q,je,ot,Ct.width,Ct.height,$t,Ct.data):Z.texSubImage2D(Z.TEXTURE_2D,Q,je,ot,ge,Re,$t,It,Ct);Z.pixelStorei(Z.UNPACK_ROW_LENGTH,si),Z.pixelStorei(Z.UNPACK_IMAGE_HEIGHT,Qt),Z.pixelStorei(Z.UNPACK_SKIP_PIXELS,rt),Z.pixelStorei(Z.UNPACK_SKIP_ROWS,Ye),Z.pixelStorei(Z.UNPACK_SKIP_IMAGES,Mi),Q===0&&$.generateMipmaps&&Z.generateMipmap(ut),X.unbindTexture()},this.copyTextureToTexture3D=function(I,$,J=null,le=null,Q=0){return I.isTexture!==!0&&(ha("WebGLRenderer: copyTextureToTexture3D function signature has changed."),J=arguments[0]||null,le=arguments[1]||null,I=arguments[2],$=arguments[3],Q=arguments[4]||0),ha('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(I,$,J,le,Q)},this.initRenderTarget=function(I){he.get(I).__webglFramebuffer===void 0&&ue.setupRenderTarget(I)},this.initTexture=function(I){I.isCubeTexture?ue.setTextureCube(I,0):I.isData3DTexture?ue.setTexture3D(I,0):I.isDataArrayTexture||I.isCompressedArrayTexture?ue.setTexture2DArray(I,0):ue.setTexture2D(I,0),X.unbindTexture()},this.resetState=function(){C=0,O=0,F=null,X.reset(),pi.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Rs}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=pt._getUnpackColorSpace()}};var Zo=class r{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ae(e),this.near=t,this.far=i}clone(){return new r(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},$o=class extends Mt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ut,this.environmentIntensity=1,this.environmentRotation=new Ut,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},dr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=mh,this.updateRanges=[],this.version=0,this.uuid=Xi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let n=0,s=this.stride;n<s;n++)this.array[e+n]=t.array[i+n];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Xi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},bi=new T,mr=class r{constructor(e,t,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=n}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)bi.fromBufferAttribute(this,t),bi.applyMatrix4(e),this.setXYZ(t,bi.x,bi.y,bi.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)bi.fromBufferAttribute(this,t),bi.applyNormalMatrix(e),this.setXYZ(t,bi.x,bi.y,bi.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)bi.fromBufferAttribute(this,t),bi.transformDirection(e),this.setXYZ(t,bi.x,bi.y,bi.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=mn(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Rt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=mn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=mn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=mn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=mn(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array),n=Rt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this}setXYZW(e,t,i,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Rt(t,this.array),i=Rt(i,this.array),n=Rt(n,this.array),s=Rt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[n+s])}return new Qe(new this.array.constructor(t),this.itemSize,this.normalized)}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new r(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[n+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var BM=new T,VM=new T,zM=new T,HM=new pe,GM=new pe,WM=new Pe,jM=new T,XM=new T,qM=new T,YM=new pe,ZM=new pe,$M=new pe;var KM=new T,JM=new T;var Bm=new T,Vm=new Tt,zm=new Tt,fv=new T,Hm=new Pe,Mo=new T,Ac=new Pi,Gm=new Pe,Rc=new Hr,pr=class extends ft{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Xd,this.bindMatrix=new Pe,this.bindMatrixInverse=new Pe,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new ii),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Mo),this.boundingBox.expandByPoint(Mo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Pi),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Mo),this.boundingSphere.expandByPoint(Mo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ac.copy(this.boundingSphere),Ac.applyMatrix4(n),e.ray.intersectsSphere(Ac)!==!1&&(Gm.copy(n).invert(),Rc.copy(e.ray).applyMatrix4(Gm),this.boundingBox!==null&&Rc.intersectsBox(this.boundingBox)===!1||this._computeIntersections(e,t,Rc)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Tt,t=this.geometry.attributes.skinWeight;for(let i=0,n=t.count;i<n;i++){e.fromBufferAttribute(t,i);let s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Xd?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===p_?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,n=this.geometry;Vm.fromBufferAttribute(n.attributes.skinIndex,e),zm.fromBufferAttribute(n.attributes.skinWeight,e),Bm.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){let a=zm.getComponent(s);if(a!==0){let o=Vm.getComponent(s);Hm.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(fv.copy(Bm).applyMatrix4(Hm),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},ba=class extends Mt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ko=class extends li{constructor(e=null,t=1,i=1,n,s,a,o,l,c=1003,h=1003,u,d){super(null,a,o,l,c,h,n,s,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Wm=new Pe,gv=new Pe,Zi=class r{constructor(e=[],t=[]){this.uuid=Xi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(16*e.length),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Pe)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Pe;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let s=0,a=e.length;s<a;s++){let o=e[s]?e[s].matrixWorld:gv;Wm.multiplyMatrices(o,t[s]),Wm.toArray(i,16*s)}n!==null&&(n.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(4*this.bones.length);e=4*Math.ceil(e/4),e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Ko(t,e,e,fn,pn);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,n=e.bones.length;i<n;i++){let s=e.bones[i],a=t[s];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),a=new ba),this.bones.push(a),this.boneInverses.push(new Pe().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let n=0,s=t.length;n<s;n++){let a=t[n];e.bones.push(a.uuid);let o=i[n];e.boneInverses.push(o.toArray())}return e}},Gr=class extends Qe{constructor(e,t,i,n=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ms=new Pe,jm=new Pe,bo=[],Xm=new ii,_v=new Pe,aa=new ft,oa=new Pi,Jo=class extends ft{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Gr(new Float32Array(16*i),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,_v)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ii),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ms),Xm.copy(e.boundingBox).applyMatrix4(ms),this.boundingBox.union(Xm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ms),oa.copy(e.boundingSphere).applyMatrix4(ms),this.boundingSphere.union(oa)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,3*e)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,16*e)}getMorphAt(e,t){let i=t.morphTargetInfluences,n=this.morphTexture.source.data.data,s=e*(i.length+1)+1;for(let a=0;a<i.length;a++)i[a]=n[s+a]}raycast(e,t){let i=this.matrixWorld,n=this.count;if(aa.geometry=this.geometry,aa.material=this.material,aa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),oa.copy(this.boundingSphere),oa.applyMatrix4(i),e.ray.intersectsSphere(oa)!==!1))for(let s=0;s<n;s++){this.getMatrixAt(s,ms),jm.multiplyMatrices(i,ms),aa.matrixWorld=jm,aa.raycast(e,bo);for(let a=0,o=bo.length;a<o;a++){let l=bo[a];l.instanceId=s,l.object=this,t.push(l)}bo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Gr(new Float32Array(3*this.instanceMatrix.count).fill(1),3)),t.toArray(this.instanceColor.array,3*e)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,16*e)}setMorphAt(e,t){let i=t.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ko(new Float32Array(n*this.count),n,this.count,gu,pn));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*e;s[l]=o,s.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Lh=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,i,n){let s=this.pool,a=this.list;this.index>=s.length&&s.push({start:-1,count:-1,z:-1,index:-1});let o=s[this.index];a.push(o),this.index++,o.start=e,o.count=t,o.z=i,o.index=n}reset(){this.list.length=0,this.index=0}},QM=new Pe,eb=new Ae(1,1,1),tb=new Ls,ib=new ii,nb=new Pi,rb=new T,sb=new T,ab=new T,ob=new Lh,lb=new ft;var Ti=class extends wi{static get type(){return"LineBasicMaterial"}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Qo=new T,el=new T,qm=new Pe,la=new Hr,So=new Pi,Cc=new T,Ym=new T,fr=class extends Mt{constructor(e=new et,t=new Ti){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let n=1,s=t.count;n<s;n++)Qo.fromBufferAttribute(t,n-1),el.fromBufferAttribute(t,n),i[n]=i[n-1],i[n]+=Qo.distanceTo(el);e.setAttribute("lineDistance",new Xe(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,s=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),So.copy(i.boundingSphere),So.applyMatrix4(n),So.radius+=s,e.ray.intersectsSphere(So)===!1)return;qm.copy(n).invert(),la.copy(e.ray).applyMatrix4(qm);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=i.index,u=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let f=d,v=m-1;f<v;f+=c){let g=h.getX(f),y=h.getX(f+1),x=wo(this,e,la,l,g,y);x&&t.push(x)}if(this.isLineLoop){let f=h.getX(m-1),v=h.getX(d),g=wo(this,e,la,l,f,v);g&&t.push(g)}}else{let d=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let f=d,v=m-1;f<v;f+=c){let g=wo(this,e,la,l,f,f+1);g&&t.push(g)}if(this.isLineLoop){let f=wo(this,e,la,l,m-1,d);f&&t.push(f)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let i=e[t[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=i.length;n<s;n++){let a=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}};function wo(r,e,t,i,n,s){let a=r.geometry.attributes.position;if(Qo.fromBufferAttribute(a,n),el.fromBufferAttribute(a,s),t.distanceSqToSegment(Qo,el,Cc,Ym)>i)return;Cc.applyMatrix4(r.matrixWorld);let o=e.ray.origin.distanceTo(Cc);return o<e.near||o>e.far?void 0:{distance:o,point:Ym.clone().applyMatrix4(r.matrixWorld),index:n,face:null,faceIndex:null,barycoord:null,object:r}}var Zm=new T,$m=new T,$i=class extends fr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let n=0,s=t.count;n<s;n+=2)Zm.fromBufferAttribute(t,n),$m.fromBufferAttribute(t,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+Zm.distanceTo($m);e.setAttribute("lineDistance",new Xe(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},tl=class extends fr{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Sa=class extends wi{static get type(){return"PointsMaterial"}constructor(e){super(),this.isPointsMaterial=!0,this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Km=new Pe,Ih=new Hr,To=new Pi,Eo=new T,il=class extends Mt{constructor(e=new et,t=new Sa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,s=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),To.copy(i.boundingSphere),To.applyMatrix4(n),To.radius+=s,e.ray.intersectsSphere(To)===!1)return;Km.copy(n).invert(),Ih.copy(e.ray).applyMatrix4(Km);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null)for(let u=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);u<d;u++){let m=c.getX(u);Eo.fromBufferAttribute(h,m),Jm(Eo,m,l,n,e,t,this)}else for(let u=Math.max(0,a.start),d=Math.min(h.count,a.start+a.count);u<d;u++)Eo.fromBufferAttribute(h,u),Jm(Eo,u,l,n,e,t,this)}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let i=e[t[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=i.length;n<s;n++){let a=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}};function Jm(r,e,t,i,n,s,a){let o=Ih.distanceSqToPoint(r);if(o<t){let l=new T;Ih.closestPointToPoint(r,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var nl=class extends li{constructor(e,t,i,n,s,a,o,l,c){super(e,t,i,n,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ki=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,n=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),s+=i.distanceTo(n),t.push(s),n=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let i=this.getLengths(),n=0,s=i.length,a;a=t||e*i[s-1];let o,l=0,c=s-1;for(;l<=c;)if(n=Math.floor(l+(c-l)/2),o=i[n]-a,o<0)l=n+1;else{if(!(o>0)){c=n;break}c=n-1}if(n=c,i[n]===a)return n/(s-1);let h=i[n];return(n+(a-h)/(i[n+1]-h))/(s-1)}getTangent(e,t){let n=e-1e-4,s=e+1e-4;n<0&&(n=0),s>1&&(s=1);let a=this.getPoint(n),o=this.getPoint(s),l=t||(a.isVector2?new pe:new T);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){let i=new T,n=[],s=[],a=[],o=new T,l=new Pe;for(let m=0;m<=e;m++){let f=m/e;n[m]=this.getTangentAt(f,new T)}s[0]=new T,a[0]=new T;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),s[0].crossVectors(n[0],o),a[0].crossVectors(n[0],s[0]);for(let m=1;m<=e;m++){if(s[m]=s[m-1].clone(),a[m]=a[m-1].clone(),o.crossVectors(n[m-1],n[m]),o.length()>Number.EPSILON){o.normalize();let f=Math.acos(ei(n[m-1].dot(n[m]),-1,1));s[m].applyMatrix4(l.makeRotationAxis(o,f))}a[m].crossVectors(n[m],s[m])}if(t===!0){let m=Math.acos(ei(s[0].dot(s[e]),-1,1));m/=e,n[0].dot(o.crossVectors(s[0],s[e]))>0&&(m=-m);for(let f=1;f<=e;f++)s[f].applyMatrix4(l.makeRotationAxis(n[f],m*f)),a[f].crossVectors(n[f],s[f])}return{tangents:n,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},wa=class extends Ki{constructor(e=0,t=0,i=1,n=1,s=0,a=2*Math.PI,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=n,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new pe){let i=t,n=2*Math.PI,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=n;for(;s>n;)s-=n;s<Number.EPSILON&&(s=a?0:n),this.aClockwise!==!0||a||(s===n?s=-n:s-=n);let o=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,m=c-this.aY;l=d*h-m*u+this.aX,c=d*u+m*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Nh=class extends wa{constructor(e,t,i,n,s,a){super(e,t,i,i,n,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Su(){let r=0,e=0,t=0,i=0;function n(s,a,o,l){r=s,e=o,t=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){n(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let d=(a-s)/c-(o-s)/(c+h)+(o-a)/h,m=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,m*=h,n(a,o,d,m)},calc:function(s){let a=s*s;return r+e*s+t*a+i*(a*s)}}}var Ao=new T,Pc=new Su,Lc=new Su,Ic=new Su,kh=class extends Ki{constructor(e=[],t=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=n}getPoint(e,t=new T){let i=t,n=this.points,s=n.length,a=(s-(this.closed?0:1))*e,o,l,c=Math.floor(a),h=a-c;this.closed?c+=c>0?0:(Math.floor(Math.abs(c)/s)+1)*s:h===0&&c===s-1&&(c=s-2,h=1),this.closed||c>0?o=n[(c-1)%s]:(Ao.subVectors(n[0],n[1]).add(n[0]),o=Ao);let u=n[c%s],d=n[(c+1)%s];if(this.closed||c+2<s?l=n[(c+2)%s]:(Ao.subVectors(n[s-1],n[s-2]).add(n[s-1]),l=Ao),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,f=Math.pow(o.distanceToSquared(u),m),v=Math.pow(u.distanceToSquared(d),m),g=Math.pow(d.distanceToSquared(l),m);v<1e-4&&(v=1),f<1e-4&&(f=v),g<1e-4&&(g=v),Pc.initNonuniformCatmullRom(o.x,u.x,d.x,l.x,f,v,g),Lc.initNonuniformCatmullRom(o.y,u.y,d.y,l.y,f,v,g),Ic.initNonuniformCatmullRom(o.z,u.z,d.z,l.z,f,v,g)}else this.curveType==="catmullrom"&&(Pc.initCatmullRom(o.x,u.x,d.x,l.x,this.tension),Lc.initCatmullRom(o.y,u.y,d.y,l.y,this.tension),Ic.initCatmullRom(o.z,u.z,d.z,l.z,this.tension));return i.set(Pc.calc(h),Lc.calc(h),Ic.calc(h)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new T().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Qm(r,e,t,i,n){let s=.5*(i-e),a=.5*(n-t),o=r*r;return(2*t-2*i+s+a)*(r*o)+(-3*t+3*i-2*s-a)*o+s*r+t}function pa(r,e,t,i){return function(n,s){let a=1-n;return a*a*s}(r,e)+function(n,s){return 2*(1-n)*n*s}(r,t)+function(n,s){return n*n*s}(r,i)}function fa(r,e,t,i,n){return function(s,a){let o=1-s;return o*o*o*a}(r,e)+function(s,a){let o=1-s;return 3*o*o*s*a}(r,t)+function(s,a){return 3*(1-s)*s*s*a}(r,i)+function(s,a){return s*s*s*a}(r,n)}var rl=class extends Ki{constructor(e=new pe,t=new pe,i=new pe,n=new pe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new pe){let i=t,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(fa(e,n.x,s.x,a.x,o.x),fa(e,n.y,s.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Uh=class extends Ki{constructor(e=new T,t=new T,i=new T,n=new T){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new T){let i=t,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(fa(e,n.x,s.x,a.x,o.x),fa(e,n.y,s.y,a.y,o.y),fa(e,n.z,s.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},sl=class extends Ki{constructor(e=new pe,t=new pe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new pe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new pe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Oh=class extends Ki{constructor(e=new T,t=new T){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new T){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new T){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},al=class extends Ki{constructor(e=new pe,t=new pe,i=new pe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new pe){let i=t,n=this.v0,s=this.v1,a=this.v2;return i.set(pa(e,n.x,s.x,a.x),pa(e,n.y,s.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ol=class extends Ki{constructor(e=new T,t=new T,i=new T){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new T){let i=t,n=this.v0,s=this.v1,a=this.v2;return i.set(pa(e,n.x,s.x,a.x),pa(e,n.y,s.y,a.y),pa(e,n.z,s.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ll=class extends Ki{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new pe){let i=t,n=this.points,s=(n.length-1)*e,a=Math.floor(s),o=s-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(Qm(o,l.x,c.x,h.x,u.x),Qm(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new pe().fromArray(n))}return this}},cl=Object.freeze({__proto__:null,ArcCurve:Nh,CatmullRomCurve3:kh,CubicBezierCurve:rl,CubicBezierCurve3:Uh,EllipseCurve:wa,LineCurve:sl,LineCurve3:Oh,QuadraticBezierCurve:al,QuadraticBezierCurve3:ol,SplineCurve:ll}),Dh=class extends Ki{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new cl[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),n=this.getCurveLengths(),s=0;for(;s<n.length;){if(n[s]>=i){let a=n[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,n=this.curves.length;i<n;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let n=0,s=this.curves;n<s.length;n++){let a=s[n],o=a.isEllipseCurve?2*e:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(new cl[n.type]().fromJSON(n))}return this}},Ta=class extends Dh{constructor(e){super(),this.type="Path",this.currentPoint=new pe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new sl(this.currentPoint.clone(),new pe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,n){let s=new al(this.currentPoint.clone(),new pe(e,t),new pe(i,n));return this.curves.push(s),this.currentPoint.set(i,n),this}bezierCurveTo(e,t,i,n,s,a){let o=new rl(this.currentPoint.clone(),new pe(e,t),new pe(i,n),new pe(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new ll(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,n,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,n,s,a),this}absarc(e,t,i,n,s,a){return this.absellipse(e,t,i,i,n,s,a),this}ellipse(e,t,i,n,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,n,s,a,o,l),this}absellipse(e,t,i,n,s,a,o,l){let c=new wa(e,t,i,n,s,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},hl=class r extends et{constructor(e=[new pe(0,-.5),new pe(.5,0),new pe(0,.5)],t=12,i=0,n=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:n},t=Math.floor(t),n=ei(n,0,2*Math.PI);let s=[],a=[],o=[],l=[],c=[],h=1/t,u=new T,d=new pe,m=new T,f=new T,v=new T,g=0,y=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:g=e[x+1].x-e[x].x,y=e[x+1].y-e[x].y,m.x=1*y,m.y=-g,m.z=0*y,v.copy(m),m.normalize(),l.push(m.x,m.y,m.z);break;case e.length-1:l.push(v.x,v.y,v.z);break;default:g=e[x+1].x-e[x].x,y=e[x+1].y-e[x].y,m.x=1*y,m.y=-g,m.z=0*y,f.copy(m),m.x+=v.x,m.y+=v.y,m.z+=v.z,m.normalize(),l.push(m.x,m.y,m.z),v.copy(f)}for(let x=0;x<=t;x++){let b=i+x*h*n,S=Math.sin(b),P=Math.cos(b);for(let C=0;C<=e.length-1;C++){u.x=e[C].x*S,u.y=e[C].y,u.z=e[C].x*P,a.push(u.x,u.y,u.z),d.x=x/t,d.y=C/(e.length-1),o.push(d.x,d.y);let O=l[3*C+0]*S,F=l[3*C+1],E=l[3*C+0]*P;c.push(O,F,E)}}for(let x=0;x<t;x++)for(let b=0;b<e.length-1;b++){let S=b+x*e.length,P=S,C=S+e.length,O=S+e.length+1,F=S+1;s.push(P,C,F),s.push(O,F,C)}this.setIndex(s),this.setAttribute("position",new Xe(a,3)),this.setAttribute("uv",new Xe(o,2)),this.setAttribute("normal",new Xe(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.points,e.segments,e.phiStart,e.phiLength)}},Fh=class r extends hl{constructor(e=1,t=1,i=4,n=8){let s=new Ta;s.absarc(0,-t/2,e,1.5*Math.PI,0),s.absarc(0,t/2,e,0,.5*Math.PI),super(s.getPoints(i),n),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:i,radialSegments:n}}static fromJSON(e){return new r(e.radius,e.length,e.capSegments,e.radialSegments)}},Bh=class r extends et{constructor(e=1,t=32,i=0,n=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:n},t=Math.max(3,t);let s=[],a=[],o=[],l=[],c=new T,h=new pe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let m=i+u/t*n;c.x=e*Math.cos(m),c.y=e*Math.sin(m),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Xe(a,3)),this.setAttribute("normal",new Xe(o,3)),this.setAttribute("uv",new Xe(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.segments,e.thetaStart,e.thetaLength)}},wn=class r extends et{constructor(e=1,t=1,i=1,n=32,s=1,a=!1,o=0,l=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),s=Math.floor(s);let h=[],u=[],d=[],m=[],f=0,v=[],g=i/2,y=0;function x(b){let S=f,P=new pe,C=new T,O=0,F=b===!0?e:t,E=b===!0?1:-1;for(let j=1;j<=n;j++)u.push(0,g*E,0),d.push(0,E,0),m.push(.5,.5),f++;let R=f;for(let j=0;j<=n;j++){let Y=j/n*l+o,K=Math.cos(Y),ee=Math.sin(Y);C.x=F*ee,C.y=g*E,C.z=F*K,u.push(C.x,C.y,C.z),d.push(0,E,0),P.x=.5*K+.5,P.y=.5*ee*E+.5,m.push(P.x,P.y),f++}for(let j=0;j<n;j++){let Y=S+j,K=R+j;b===!0?h.push(K,K+1,Y):h.push(K+1,K,Y),O+=3}c.addGroup(y,O,b===!0?1:2),y+=O}(function(){let b=new T,S=new T,P=0,C=(t-e)/i;for(let O=0;O<=s;O++){let F=[],E=O/s,R=E*(t-e)+e;for(let j=0;j<=n;j++){let Y=j/n,K=Y*l+o,ee=Math.sin(K),ne=Math.cos(K);S.x=R*ee,S.y=-E*i+g,S.z=R*ne,u.push(S.x,S.y,S.z),b.set(ee,C,ne).normalize(),d.push(b.x,b.y,b.z),m.push(Y,1-E),F.push(f++)}v.push(F)}for(let O=0;O<n;O++)for(let F=0;F<s;F++){let E=v[F][O],R=v[F+1][O],j=v[F+1][O+1],Y=v[F][O+1];(e>0||F!==0)&&(h.push(E,R,Y),P+=3),(t>0||F!==s-1)&&(h.push(R,j,Y),P+=3)}c.addGroup(y,P,0),y+=P})(),a===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Xe(u,3)),this.setAttribute("normal",new Xe(d,3)),this.setAttribute("uv",new Xe(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Vh=class r extends wn{constructor(e=1,t=1,i=32,n=1,s=!1,a=0,o=2*Math.PI){super(0,e,t,i,n,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:n,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new r(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Wr=class r extends et{constructor(e=[],t=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:n};let s=[],a=[];function o(d,m,f,v){let g=v+1,y=[];for(let x=0;x<=g;x++){y[x]=[];let b=d.clone().lerp(f,x/g),S=m.clone().lerp(f,x/g),P=g-x;for(let C=0;C<=P;C++)y[x][C]=C===0&&x===g?b:b.clone().lerp(S,C/P)}for(let x=0;x<g;x++)for(let b=0;b<2*(g-x)-1;b++){let S=Math.floor(b/2);b%2==0?(l(y[x][S+1]),l(y[x+1][S]),l(y[x][S])):(l(y[x][S+1]),l(y[x+1][S+1]),l(y[x+1][S]))}}function l(d){s.push(d.x,d.y,d.z)}function c(d,m){let f=3*d;m.x=e[f+0],m.y=e[f+1],m.z=e[f+2]}function h(d,m,f,v){v<0&&d.x===1&&(a[m]=d.x-1),f.x===0&&f.z===0&&(a[m]=v/2/Math.PI+.5)}function u(d){return Math.atan2(d.z,-d.x)}(function(d){let m=new T,f=new T,v=new T;for(let g=0;g<t.length;g+=3)c(t[g+0],m),c(t[g+1],f),c(t[g+2],v),o(m,f,v,d)})(n),function(d){let m=new T;for(let f=0;f<s.length;f+=3)m.x=s[f+0],m.y=s[f+1],m.z=s[f+2],m.normalize().multiplyScalar(d),s[f+0]=m.x,s[f+1]=m.y,s[f+2]=m.z}(i),function(){let d=new T;for(let f=0;f<s.length;f+=3){d.x=s[f+0],d.y=s[f+1],d.z=s[f+2];let v=u(d)/2/Math.PI+.5,g=(m=d,Math.atan2(-m.y,Math.sqrt(m.x*m.x+m.z*m.z))/Math.PI+.5);a.push(v,1-g)}var m;(function(){let f=new T,v=new T,g=new T,y=new T,x=new pe,b=new pe,S=new pe;for(let P=0,C=0;P<s.length;P+=9,C+=6){f.set(s[P+0],s[P+1],s[P+2]),v.set(s[P+3],s[P+4],s[P+5]),g.set(s[P+6],s[P+7],s[P+8]),x.set(a[C+0],a[C+1]),b.set(a[C+2],a[C+3]),S.set(a[C+4],a[C+5]),y.copy(f).add(v).add(g).divideScalar(3);let O=u(y);h(x,C+0,f,O),h(b,C+2,v,O),h(S,C+4,g,O)}})(),function(){for(let f=0;f<a.length;f+=6){let v=a[f+0],g=a[f+2],y=a[f+4],x=Math.max(v,g,y),b=Math.min(v,g,y);x>.9&&b<.1&&(v<.2&&(a[f+0]+=1),g<.2&&(a[f+2]+=1),y<.2&&(a[f+4]+=1))}}()}(),this.setAttribute("position",new Xe(s,3)),this.setAttribute("normal",new Xe(s.slice(),3)),this.setAttribute("uv",new Xe(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.vertices,e.indices,e.radius,e.details)}},zh=class r extends Wr{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,n=1/i;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-n,-i,0,-n,i,0,n,-i,0,n,i,-n,-i,0,-n,i,0,n,-i,0,n,i,0,-i,0,-n,i,0,-n,-i,0,n,i,0,n],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Ro=new T,Co=new T,Nc=new T,Po=new rr,Hh=class extends et{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let n=Math.pow(10,4),s=Math.cos(ys*t),a=e.getIndex(),o=e.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),d={},m=[];for(let f=0;f<l;f+=3){a?(c[0]=a.getX(f),c[1]=a.getX(f+1),c[2]=a.getX(f+2)):(c[0]=f,c[1]=f+1,c[2]=f+2);let{a:v,b:g,c:y}=Po;if(v.fromBufferAttribute(o,c[0]),g.fromBufferAttribute(o,c[1]),y.fromBufferAttribute(o,c[2]),Po.getNormal(Nc),u[0]=`${Math.round(v.x*n)},${Math.round(v.y*n)},${Math.round(v.z*n)}`,u[1]=`${Math.round(g.x*n)},${Math.round(g.y*n)},${Math.round(g.z*n)}`,u[2]=`${Math.round(y.x*n)},${Math.round(y.y*n)},${Math.round(y.z*n)}`,u[0]!==u[1]&&u[1]!==u[2]&&u[2]!==u[0])for(let x=0;x<3;x++){let b=(x+1)%3,S=u[x],P=u[b],C=Po[h[x]],O=Po[h[b]],F=`${S}_${P}`,E=`${P}_${S}`;E in d&&d[E]?(Nc.dot(d[E].normal)<=s&&(m.push(C.x,C.y,C.z),m.push(O.x,O.y,O.z)),d[E]=null):F in d||(d[F]={index0:c[x],index1:c[b],normal:Nc.clone()})}}for(let f in d)if(d[f]){let{index0:v,index1:g}=d[f];Ro.fromBufferAttribute(o,v),Co.fromBufferAttribute(o,g),m.push(Ro.x,Ro.y,Ro.z),m.push(Co.x,Co.y,Co.z)}this.setAttribute("position",new Xe(m,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},ul=class extends Ta{constructor(e){super(e),this.uuid=Xi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,n=this.holes.length;i<n;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(new Ta().fromJSON(n))}return this}},vv=function(r,e,t=2){let i=e&&e.length,n=i?e[0]*t:r.length,s=ep(r,0,n,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c,h,u,d,m;if(i&&(s=function(f,v,g,y){let x=[],b,S,P,C,O;for(b=0,S=v.length;b<S;b++)P=v[b]*y,C=b<S-1?v[b+1]*y:f.length,O=ep(f,P,C,y,!1),O===O.next&&(O.steiner=!0),x.push(Ev(O));for(x.sort(Sv),b=0;b<x.length;b++)g=wv(x[b],g);return g}(r,e,s,t)),r.length>80*t){o=c=r[0],l=h=r[1];for(let f=t;f<n;f+=t)u=r[f],d=r[f+1],u<o&&(o=u),d<l&&(l=d),u>c&&(c=u),d>h&&(h=d);m=Math.max(c-o,h-l),m=m!==0?32767/m:0}return Ea(s,a,t,o,l,m,0),a};function ep(r,e,t,i,n){let s,a;if(n===function(o,l,c,h){let u=0;for(let d=l,m=c-h;d<c;d+=h)u+=(o[m]-o[d])*(o[d+1]+o[m+1]),m=d;return u}(r,e,t,i)>0)for(s=e;s<t;s+=i)a=tp(s,r[s],r[s+1],a);else for(s=t-i;s>=e;s-=i)a=tp(s,r[s],r[s+1],a);return a&&Al(a,a.next)&&(Ra(a),a=a.next),a}function jr(r,e){if(!r)return r;e||(e=r);let t,i=r;do if(t=!1,i.steiner||!Al(i,i.next)&&qt(i.prev,i,i.next)!==0)i=i.next;else{if(Ra(i),i=e=i.prev,i===i.next)break;t=!0}while(t||i!==e);return e}function Ea(r,e,t,i,n,s,a){if(!r)return;!a&&s&&function(h,u,d,m){let f=h;do f.z===0&&(f.z=Gh(f.x,f.y,u,d,m)),f.prevZ=f.prev,f.nextZ=f.next,f=f.next;while(f!==h);f.prevZ.nextZ=null,f.prevZ=null,function(v){let g,y,x,b,S,P,C,O,F=1;do{for(y=v,v=null,S=null,P=0;y;){for(P++,x=y,C=0,g=0;g<F&&(C++,x=x.nextZ,x);g++);for(O=F;C>0||O>0&&x;)C!==0&&(O===0||!x||y.z<=x.z)?(b=y,y=y.nextZ,C--):(b=x,x=x.nextZ,O--),S?S.nextZ=b:v=b,b.prevZ=S,S=b;y=x}S.nextZ=null,F*=2}while(P>1)}(f)}(r,i,n,s);let o,l,c=r;for(;r.prev!==r.next;)if(o=r.prev,l=r.next,s?xv(r,i,n,s):yv(r))e.push(o.i/t|0),e.push(r.i/t|0),e.push(l.i/t|0),Ra(r),r=l.next,c=l.next;else if((r=l)===c){a?a===1?Ea(r=Mv(jr(r),e,t),e,t,i,n,s,2):a===2&&bv(r,e,t,i,n,s):Ea(jr(r),e,t,i,n,s,1);break}}function yv(r){let e=r.prev,t=r,i=r.next;if(qt(e,t,i)>=0)return!1;let n=e.x,s=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=n<s?n<a?n:a:s<a?s:a,u=o<l?o<c?o:c:l<c?l:c,d=n>s?n>a?n:a:s>a?s:a,m=o>l?o>c?o:c:l>c?l:c,f=i.next;for(;f!==e;){if(f.x>=h&&f.x<=d&&f.y>=u&&f.y<=m&&vs(n,o,s,l,a,c,f.x,f.y)&&qt(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function xv(r,e,t,i){let n=r.prev,s=r,a=r.next;if(qt(n,s,a)>=0)return!1;let o=n.x,l=s.x,c=a.x,h=n.y,u=s.y,d=a.y,m=o<l?o<c?o:c:l<c?l:c,f=h<u?h<d?h:d:u<d?u:d,v=o>l?o>c?o:c:l>c?l:c,g=h>u?h>d?h:d:u>d?u:d,y=Gh(m,f,e,t,i),x=Gh(v,g,e,t,i),b=r.prevZ,S=r.nextZ;for(;b&&b.z>=y&&S&&S.z<=x;){if(b.x>=m&&b.x<=v&&b.y>=f&&b.y<=g&&b!==n&&b!==a&&vs(o,h,l,u,c,d,b.x,b.y)&&qt(b.prev,b,b.next)>=0||(b=b.prevZ,S.x>=m&&S.x<=v&&S.y>=f&&S.y<=g&&S!==n&&S!==a&&vs(o,h,l,u,c,d,S.x,S.y)&&qt(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;b&&b.z>=y;){if(b.x>=m&&b.x<=v&&b.y>=f&&b.y<=g&&b!==n&&b!==a&&vs(o,h,l,u,c,d,b.x,b.y)&&qt(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;S&&S.z<=x;){if(S.x>=m&&S.x<=v&&S.y>=f&&S.y<=g&&S!==n&&S!==a&&vs(o,h,l,u,c,d,S.x,S.y)&&qt(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function Mv(r,e,t){let i=r;do{let n=i.prev,s=i.next.next;!Al(n,s)&&Up(n,i,i.next,s)&&Aa(n,s)&&Aa(s,n)&&(e.push(n.i/t|0),e.push(i.i/t|0),e.push(s.i/t|0),Ra(i),Ra(i.next),i=r=s),i=i.next}while(i!==r);return jr(i)}function bv(r,e,t,i,n,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Av(a,o)){let l=Op(a,o);return a=jr(a,a.next),l=jr(l,l.next),Ea(a,e,t,i,n,s,0),void Ea(l,e,t,i,n,s,0)}o=o.next}a=a.next}while(a!==r)}function Sv(r,e){return r.x-e.x}function wv(r,e){let t=function(n,s){let a,o=s,l=-1/0,c=n.x,h=n.y;do{if(h<=o.y&&h>=o.next.y&&o.next.y!==o.y){let g=o.x+(h-o.y)*(o.next.x-o.x)/(o.next.y-o.y);if(g<=c&&g>l&&(l=g,a=o.x<o.next.x?o:o.next,g===c))return a}o=o.next}while(o!==s);if(!a)return null;let u=a,d=a.x,m=a.y,f,v=1/0;o=a;do c>=o.x&&o.x>=d&&c!==o.x&&vs(h<m?c:l,h,d,m,h<m?l:c,h,o.x,o.y)&&(f=Math.abs(h-o.y)/(c-o.x),Aa(o,n)&&(f<v||f===v&&(o.x>a.x||o.x===a.x&&Tv(a,o)))&&(a=o,v=f)),o=o.next;while(o!==u);return a}(r,e);if(!t)return e;let i=Op(t,r);return jr(i,i.next),jr(t,t.next)}function Tv(r,e){return qt(r.prev,r,e.prev)<0&&qt(e.next,r,r.next)<0}function Gh(r,e,t,i,n){return(r=1431655765&((r=858993459&((r=252645135&((r=16711935&((r=(r-t)*n|0)|r<<8))|r<<4))|r<<2))|r<<1))|(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-i)*n|0)|e<<8))|e<<4))|e<<2))|e<<1))<<1}function Ev(r){let e=r,t=r;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==r);return t}function vs(r,e,t,i,n,s,a,o){return(n-a)*(e-o)>=(r-a)*(s-o)&&(r-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(n-a)*(i-o)}function Av(r,e){return r.next.i!==e.i&&r.prev.i!==e.i&&!function(t,i){let n=t;do{if(n.i!==t.i&&n.next.i!==t.i&&n.i!==i.i&&n.next.i!==i.i&&Up(n,n.next,t,i))return!0;n=n.next}while(n!==t);return!1}(r,e)&&(Aa(r,e)&&Aa(e,r)&&function(t,i){let n=t,s=!1,a=(t.x+i.x)/2,o=(t.y+i.y)/2;do n.y>o!=n.next.y>o&&n.next.y!==n.y&&a<(n.next.x-n.x)*(o-n.y)/(n.next.y-n.y)+n.x&&(s=!s),n=n.next;while(n!==t);return s}(r,e)&&(qt(r.prev,r,e.prev)||qt(r,e.prev,e))||Al(r,e)&&qt(r.prev,r,r.next)>0&&qt(e.prev,e,e.next)>0)}function qt(r,e,t){return(e.y-r.y)*(t.x-e.x)-(e.x-r.x)*(t.y-e.y)}function Al(r,e){return r.x===e.x&&r.y===e.y}function Up(r,e,t,i){let n=Io(qt(r,e,t)),s=Io(qt(r,e,i)),a=Io(qt(t,i,r)),o=Io(qt(t,i,e));return n!==s&&a!==o||!(n!==0||!Lo(r,t,e))||!(s!==0||!Lo(r,i,e))||!(a!==0||!Lo(t,r,i))||!(o!==0||!Lo(t,e,i))}function Lo(r,e,t){return e.x<=Math.max(r.x,t.x)&&e.x>=Math.min(r.x,t.x)&&e.y<=Math.max(r.y,t.y)&&e.y>=Math.min(r.y,t.y)}function Io(r){return r>0?1:r<0?-1:0}function Aa(r,e){return qt(r.prev,r,r.next)<0?qt(r,e,r.next)>=0&&qt(r,r.prev,e)>=0:qt(r,e,r.prev)<0||qt(r,r.next,e)<0}function Op(r,e){let t=new Wh(r.i,r.x,r.y),i=new Wh(e.i,e.x,e.y),n=r.next,s=e.prev;return r.next=e,e.prev=r,t.next=n,n.prev=t,i.next=t,t.prev=i,s.next=i,i.prev=s,i}function tp(r,e,t,i){let n=new Wh(r,e,t);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Ra(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function Wh(r,e,t){this.i=r,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}var lr=class r{static area(e){let t=e.length,i=0;for(let n=t-1,s=0;s<t;n=s++)i+=e[n].x*e[s].y-e[s].x*e[n].y;return .5*i}static isClockWise(e){return r.area(e)<0}static triangulateShape(e,t){let i=[],n=[],s=[];ip(e),np(i,e);let a=e.length;t.forEach(ip);for(let l=0;l<t.length;l++)n.push(a),a+=t[l].length,np(i,t[l]);let o=vv(i,n);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function ip(r){let e=r.length;e>2&&r[e-1].equals(r[0])&&r.pop()}function np(r,e){for(let t=0;t<e.length;t++)r.push(e[t].x),r.push(e[t].y)}var jh=class r extends et{constructor(e=new ul([new pe(.5,.5),new pe(-.5,.5),new pe(-.5,-.5),new pe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,n=[],s=[];for(let o=0,l=e.length;o<l;o++)a(e[o]);function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled===void 0||t.bevelEnabled,m=t.bevelThickness!==void 0?t.bevelThickness:.2,f=t.bevelSize!==void 0?t.bevelSize:m-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,y=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:Rv,b,S,P,C,O,F=!1;y&&(b=y.getSpacedPoints(h),F=!0,d=!1,S=y.computeFrenetFrames(h,!1),P=new T,C=new T,O=new T),d||(g=0,m=0,f=0,v=0);let E=o.extractPoints(c),R=E.shape,j=E.holes;if(!lr.isClockWise(R)){R=R.reverse();for(let G=0,B=j.length;G<B;G++){let H=j[G];lr.isClockWise(H)&&(j[G]=H.reverse())}}let Y=lr.triangulateShape(R,j),K=R;for(let G=0,B=j.length;G<B;G++){let H=j[G];R=R.concat(H)}function ee(G,B,H){return B||console.error("THREE.ExtrudeGeometry: vec does not exist"),G.clone().addScaledVector(B,H)}let ne=R.length,oe=Y.length;function fe(G,B,H){let L,z,q,de=G.x-B.x,X=G.y-B.y,ce=H.x-G.x,he=H.y-G.y,ue=de*de+X*X,we=de*he-X*ce;if(Math.abs(we)>Number.EPSILON){let Ce=Math.sqrt(ue),De=Math.sqrt(ce*ce+he*he),qe=B.x-X/Ce,st=B.y+de/Ce,it=((H.x-he/De-qe)*he-(H.y+ce/De-st)*ce)/(de*he-X*ce);L=qe+de*it-G.x,z=st+X*it-G.y;let Fe=L*L+z*z;if(Fe<=2)return new pe(L,z);q=Math.sqrt(Fe/2)}else{let Ce=!1;de>Number.EPSILON?ce>Number.EPSILON&&(Ce=!0):de<-Number.EPSILON?ce<-Number.EPSILON&&(Ce=!0):Math.sign(X)===Math.sign(he)&&(Ce=!0),Ce?(L=-X,z=de,q=Math.sqrt(ue)):(L=de,z=X,q=Math.sqrt(ue/2))}return new pe(L/q,z/q)}let me=[];for(let G=0,B=K.length,H=B-1,L=G+1;G<B;G++,H++,L++)H===B&&(H=0),L===B&&(L=0),me[G]=fe(K[G],K[H],K[L]);let Se=[],Be,re=me.concat();for(let G=0,B=j.length;G<B;G++){let H=j[G];Be=[];for(let L=0,z=H.length,q=z-1,de=L+1;L<z;L++,q++,de++)q===z&&(q=0),de===z&&(de=0),Be[L]=fe(H[L],H[q],H[de]);Se.push(Be),re=re.concat(Be)}for(let G=0;G<g;G++){let B=G/g,H=m*Math.cos(B*Math.PI/2),L=f*Math.sin(B*Math.PI/2)+v;for(let z=0,q=K.length;z<q;z++){let de=ee(K[z],me[z],L);Ne(de.x,de.y,-H)}for(let z=0,q=j.length;z<q;z++){let de=j[z];Be=Se[z];for(let X=0,ce=de.length;X<ce;X++){let he=ee(de[X],Be[X],L);Ne(he.x,he.y,-H)}}}let _e=f+v;for(let G=0;G<ne;G++){let B=d?ee(R[G],re[G],_e):R[G];F?(C.copy(S.normals[0]).multiplyScalar(B.x),P.copy(S.binormals[0]).multiplyScalar(B.y),O.copy(b[0]).add(C).add(P),Ne(O.x,O.y,O.z)):Ne(B.x,B.y,0)}for(let G=1;G<=h;G++)for(let B=0;B<ne;B++){let H=d?ee(R[B],re[B],_e):R[B];F?(C.copy(S.normals[G]).multiplyScalar(H.x),P.copy(S.binormals[G]).multiplyScalar(H.y),O.copy(b[G]).add(C).add(P),Ne(O.x,O.y,O.z)):Ne(H.x,H.y,u/h*G)}for(let G=g-1;G>=0;G--){let B=G/g,H=m*Math.cos(B*Math.PI/2),L=f*Math.sin(B*Math.PI/2)+v;for(let z=0,q=K.length;z<q;z++){let de=ee(K[z],me[z],L);Ne(de.x,de.y,u+H)}for(let z=0,q=j.length;z<q;z++){let de=j[z];Be=Se[z];for(let X=0,ce=de.length;X<ce;X++){let he=ee(de[X],Be[X],L);F?Ne(he.x,he.y+b[h-1].y,b[h-1].x+H):Ne(he.x,he.y,u+H)}}}function Ie(G,B){let H=G.length;for(;--H>=0;){let L=H,z=H-1;z<0&&(z=G.length-1);for(let q=0,de=h+2*g;q<de;q++){let X=ne*q,ce=ne*(q+1);U(B+L+X,B+z+X,B+z+ce,B+L+ce)}}}function Ne(G,B,H){l.push(G),l.push(B),l.push(H)}function Ee(G,B,H){N(G),N(B),N(H);let L=n.length/3,z=x.generateTopUV(i,n,L-3,L-2,L-1);W(z[0]),W(z[1]),W(z[2])}function U(G,B,H,L){N(G),N(B),N(L),N(B),N(H),N(L);let z=n.length/3,q=x.generateSideWallUV(i,n,z-6,z-3,z-2,z-1);W(q[0]),W(q[1]),W(q[3]),W(q[1]),W(q[2]),W(q[3])}function N(G){n.push(l[3*G+0]),n.push(l[3*G+1]),n.push(l[3*G+2])}function W(G){s.push(G.x),s.push(G.y)}(function(){let G=n.length/3;if(d){let B=0,H=ne*B;for(let L=0;L<oe;L++){let z=Y[L];Ee(z[2]+H,z[1]+H,z[0]+H)}B=h+2*g,H=ne*B;for(let L=0;L<oe;L++){let z=Y[L];Ee(z[0]+H,z[1]+H,z[2]+H)}}else{for(let B=0;B<oe;B++){let H=Y[B];Ee(H[2],H[1],H[0])}for(let B=0;B<oe;B++){let H=Y[B];Ee(H[0]+ne*h,H[1]+ne*h,H[2]+ne*h)}}i.addGroup(G,n.length/3-G,0)})(),function(){let G=n.length/3,B=0;Ie(K,B),B+=K.length;for(let H=0,L=j.length;H<L;H++){let z=j[H];Ie(z,B),B+=z.length}i.addGroup(G,n.length/3-G,1)}()}this.setAttribute("position",new Xe(n,3)),this.setAttribute("uv",new Xe(s,2)),this.computeVertexNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(t,i,n){if(n.shapes=[],Array.isArray(t))for(let s=0,a=t.length;s<a;s++){let o=t[s];n.shapes.push(o.uuid)}else n.shapes.push(t.uuid);return n.options=Object.assign({},i),i.extrudePath!==void 0&&(n.options.extrudePath=i.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(e,t){let i=[];for(let s=0,a=e.shapes.length;s<a;s++){let o=t[e.shapes[s]];i.push(o)}let n=e.options.extrudePath;return n!==void 0&&(e.options.extrudePath=new cl[n.type]().fromJSON(n)),new r(i,e.options)}},Rv={generateTopUV:function(r,e,t,i,n){let s=e[3*t],a=e[3*t+1],o=e[3*i],l=e[3*i+1],c=e[3*n],h=e[3*n+1];return[new pe(s,a),new pe(o,l),new pe(c,h)]},generateSideWallUV:function(r,e,t,i,n,s){let a=e[3*t],o=e[3*t+1],l=e[3*t+2],c=e[3*i],h=e[3*i+1],u=e[3*i+2],d=e[3*n],m=e[3*n+1],f=e[3*n+2],v=e[3*s],g=e[3*s+1],y=e[3*s+2];return Math.abs(o-h)<Math.abs(a-c)?[new pe(a,1-l),new pe(c,1-u),new pe(d,1-f),new pe(v,1-y)]:[new pe(o,1-l),new pe(h,1-u),new pe(m,1-f),new pe(g,1-y)]}},Xh=class r extends Wr{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2;super([-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},qh=class r extends Wr{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Ca=class r extends et{constructor(e=.5,t=1,i=32,n=1,s=0,a=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:n,thetaStart:s,thetaLength:a},i=Math.max(3,i);let o=[],l=[],c=[],h=[],u=e,d=(t-e)/(n=Math.max(1,n)),m=new T,f=new pe;for(let v=0;v<=n;v++){for(let g=0;g<=i;g++){let y=s+g/i*a;m.x=u*Math.cos(y),m.y=u*Math.sin(y),l.push(m.x,m.y,m.z),c.push(0,0,1),f.x=(m.x/t+1)/2,f.y=(m.y/t+1)/2,h.push(f.x,f.y)}u+=d}for(let v=0;v<n;v++){let g=v*(i+1);for(let y=0;y<i;y++){let x=y+g,b=x,S=x+i+1,P=x+i+2,C=x+1;o.push(b,S,C),o.push(S,P,C)}}this.setIndex(o),this.setAttribute("position",new Xe(l,3)),this.setAttribute("normal",new Xe(c,3)),this.setAttribute("uv",new Xe(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Yh=class r extends et{constructor(e=new ul([new pe(0,.5),new pe(-.5,-.5),new pe(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],n=[],s=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;function c(h){let u=n.length/3,d=h.extractPoints(t),m=d.shape,f=d.holes;lr.isClockWise(m)===!1&&(m=m.reverse());for(let g=0,y=f.length;g<y;g++){let x=f[g];lr.isClockWise(x)===!0&&(f[g]=x.reverse())}let v=lr.triangulateShape(m,f);for(let g=0,y=f.length;g<y;g++){let x=f[g];m=m.concat(x)}for(let g=0,y=m.length;g<y;g++){let x=m[g];n.push(x.x,x.y,0),s.push(0,0,1),a.push(x.x,x.y)}for(let g=0,y=v.length;g<y;g++){let x=v[g],b=x[0]+u,S=x[1]+u,P=x[2]+u;i.push(b,S,P),l+=3}}this.setIndex(i),this.setAttribute("position",new Xe(n,3)),this.setAttribute("normal",new Xe(s,3)),this.setAttribute("uv",new Xe(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(t,i){if(i.shapes=[],Array.isArray(t))for(let n=0,s=t.length;n<s;n++){let a=t[n];i.shapes.push(a.uuid)}else i.shapes.push(t.uuid);return i}(this.parameters.shapes,e)}static fromJSON(e,t){let i=[];for(let n=0,s=e.shapes.length;n<s;n++){let a=t[e.shapes[n]];i.push(a)}return new r(i,e.curveSegments)}},qn=class r extends et{constructor(e=1,t=32,i=16,n=0,s=2*Math.PI,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:n,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new T,d=new T,m=[],f=[],v=[],g=[];for(let y=0;y<=i;y++){let x=[],b=y/i,S=0;y===0&&a===0?S=.5/t:y===i&&l===Math.PI&&(S=-.5/t);for(let P=0;P<=t;P++){let C=P/t;u.x=-e*Math.cos(n+C*s)*Math.sin(a+b*o),u.y=e*Math.cos(a+b*o),u.z=e*Math.sin(n+C*s)*Math.sin(a+b*o),f.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),g.push(C+S,1-b),x.push(c++)}h.push(x)}for(let y=0;y<i;y++)for(let x=0;x<t;x++){let b=h[y][x+1],S=h[y][x],P=h[y+1][x],C=h[y+1][x+1];(y!==0||a>0)&&m.push(b,S,C),(y!==i-1||l<Math.PI)&&m.push(S,P,C)}this.setIndex(m),this.setAttribute("position",new Xe(f,3)),this.setAttribute("normal",new Xe(v,3)),this.setAttribute("uv",new Xe(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},Zh=class r extends Wr{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new r(e.radius,e.detail)}},Pa=class r extends et{constructor(e=1,t=.4,i=12,n=48,s=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:n,arc:s},i=Math.floor(i),n=Math.floor(n);let a=[],o=[],l=[],c=[],h=new T,u=new T,d=new T;for(let m=0;m<=i;m++)for(let f=0;f<=n;f++){let v=f/n*s,g=m/i*Math.PI*2;u.x=(e+t*Math.cos(g))*Math.cos(v),u.y=(e+t*Math.cos(g))*Math.sin(v),u.z=t*Math.sin(g),o.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(f/n),c.push(m/i)}for(let m=1;m<=i;m++)for(let f=1;f<=n;f++){let v=(n+1)*m+f-1,g=(n+1)*(m-1)+f-1,y=(n+1)*(m-1)+f,x=(n+1)*m+f;a.push(v,g,x),a.push(g,y,x)}this.setIndex(a),this.setAttribute("position",new Xe(o,3)),this.setAttribute("normal",new Xe(l,3)),this.setAttribute("uv",new Xe(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},$h=class r extends et{constructor(e=1,t=.4,i=64,n=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:i,radialSegments:n,p:s,q:a},i=Math.floor(i),n=Math.floor(n);let o=[],l=[],c=[],h=[],u=new T,d=new T,m=new T,f=new T,v=new T,g=new T,y=new T;for(let b=0;b<=i;++b){let S=b/i*s*Math.PI*2;x(S,s,a,e,m),x(S+.01,s,a,e,f),g.subVectors(f,m),y.addVectors(f,m),v.crossVectors(g,y),y.crossVectors(v,g),v.normalize(),y.normalize();for(let P=0;P<=n;++P){let C=P/n*Math.PI*2,O=-t*Math.cos(C),F=t*Math.sin(C);u.x=m.x+(O*y.x+F*v.x),u.y=m.y+(O*y.y+F*v.y),u.z=m.z+(O*y.z+F*v.z),l.push(u.x,u.y,u.z),d.subVectors(u,m).normalize(),c.push(d.x,d.y,d.z),h.push(b/i),h.push(P/n)}}for(let b=1;b<=i;b++)for(let S=1;S<=n;S++){let P=(n+1)*(b-1)+(S-1),C=(n+1)*b+(S-1),O=(n+1)*b+S,F=(n+1)*(b-1)+S;o.push(P,C,F),o.push(C,O,F)}function x(b,S,P,C,O){let F=Math.cos(b),E=Math.sin(b),R=P/S*b,j=Math.cos(R);O.x=C*(2+j)*.5*F,O.y=C*(2+j)*E*.5,O.z=C*Math.sin(R)*.5}this.setIndex(o),this.setAttribute("position",new Xe(l,3)),this.setAttribute("normal",new Xe(c,3)),this.setAttribute("uv",new Xe(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new r(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}},Kh=class r extends et{constructor(e=new ol(new T(-1,-1,0),new T(-1,1,0),new T(1,1,0)),t=64,i=1,n=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:n,closed:s};let a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new T,l=new T,c=new pe,h=new T,u=[],d=[],m=[],f=[];function v(g){h=e.getPointAt(g/t,h);let y=a.normals[g],x=a.binormals[g];for(let b=0;b<=n;b++){let S=b/n*Math.PI*2,P=Math.sin(S),C=-Math.cos(S);l.x=C*y.x+P*x.x,l.y=C*y.y+P*x.y,l.z=C*y.z+P*x.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}(function(){for(let g=0;g<t;g++)v(g);v(s===!1?t:0),function(){for(let g=0;g<=t;g++)for(let y=0;y<=n;y++)c.x=g/t,c.y=y/n,m.push(c.x,c.y)}(),function(){for(let g=1;g<=t;g++)for(let y=1;y<=n;y++){let x=(n+1)*(g-1)+(y-1),b=(n+1)*g+(y-1),S=(n+1)*g+y,P=(n+1)*(g-1)+y;f.push(x,b,P),f.push(b,S,P)}}()})(),this.setIndex(f),this.setAttribute("position",new Xe(u,3)),this.setAttribute("normal",new Xe(d,3)),this.setAttribute("uv",new Xe(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new r(new cl[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},Jh=class extends et{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],i=new Set,n=new T,s=new T;if(e.index!==null){let a=e.attributes.position,o=e.index,l=e.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let u=l[c],d=u.start;for(let m=d,f=d+u.count;m<f;m+=3)for(let v=0;v<3;v++){let g=o.getX(m+v),y=o.getX(m+(v+1)%3);n.fromBufferAttribute(a,g),s.fromBufferAttribute(a,y),rp(n,s,i)===!0&&(t.push(n.x,n.y,n.z),t.push(s.x,s.y,s.z))}}}else{let a=e.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,u=3*o+(c+1)%3;n.fromBufferAttribute(a,h),s.fromBufferAttribute(a,u),rp(n,s,i)===!0&&(t.push(n.x,n.y,n.z),t.push(s.x,s.y,s.z))}}this.setAttribute("position",new Xe(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function rp(r,e,t){let i=`${r.x},${r.y},${r.z}-${e.x},${e.y},${e.z}`,n=`${e.x},${e.y},${e.z}-${r.x},${r.y},${r.z}`;return t.has(i)!==!0&&t.has(n)!==!0&&(t.add(i),t.add(n),!0)}var cb=Object.freeze({__proto__:null,BoxGeometry:hr,CapsuleGeometry:Fh,CircleGeometry:Bh,ConeGeometry:Vh,CylinderGeometry:wn,DodecahedronGeometry:zh,EdgesGeometry:Hh,ExtrudeGeometry:jh,IcosahedronGeometry:Xh,LatheGeometry:hl,OctahedronGeometry:qh,PlaneGeometry:ur,PolyhedronGeometry:Wr,RingGeometry:Ca,ShapeGeometry:Yh,SphereGeometry:qn,TetrahedronGeometry:Zh,TorusGeometry:Pa,TorusKnotGeometry:$h,TubeGeometry:Kh,WireframeGeometry:Jh});var Tn=class extends wi{static get type(){return"MeshStandardMaterial"}constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new pe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ut,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ei=class extends Tn{static get type(){return"MeshPhysicalMaterial"}constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new pe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ei(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ae(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ae(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ae(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};function No(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function Cv(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function Pv(r){let e=r.length,t=new Array(e);for(let i=0;i!==e;++i)t[i]=i;return t.sort(function(i,n){return r[i]-r[n]}),t}function sp(r,e,t){let i=r.length,n=new r.constructor(i);for(let s=0,a=0;a!==i;++s){let o=t[s]*e;for(let l=0;l!==e;++l)n[a++]=r[o+l]}return n}function Dp(r,e,t,i){let n=1,s=r[0];for(;s!==void 0&&s[i]===void 0;)s=r[n++];if(s===void 0)return;let a=s[i];if(a!==void 0)if(Array.isArray(a))do a=s[i],a!==void 0&&(e.push(s.time),t.push.apply(t,a)),s=r[n++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[i],a!==void 0&&(e.push(s.time),a.toArray(t,t.length)),s=r[n++];while(s!==void 0);else do a=s[i],a!==void 0&&(e.push(s.time),t.push(a)),s=r[n++];while(s!==void 0)}var gr=class{constructor(e,t,i,n){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,n=t[i],s=t[i-1];e:{t:{let a;i:{n:if(!(e<n)){for(let o=i+2;;){if(n===void 0){if(e<s)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=t[++i],e<n)break t}a=t.length;break i}if(e>=s)break e;{let o=t[1];e<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=s,s=t[--i-1],e>=s)break t}a=i,i=0}}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(n=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,e,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=e*n;for(let a=0;a!==n;++a)t[a]=i[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Qh=class extends gr{constructor(e,t,i,n){super(e,t,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gs,endingEnd:gs}}intervalChanged_(e,t,i){let n=this.parameterPositions,s=e-2,a=e+1,o=n[s],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case _s:s=e,o=2*t-i;break;case Bo:s=n.length-2,o=t+n[s]-n[s+1];break;default:s=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case _s:a=e,l=2*i-t;break;case Bo:a=1,l=i+n[1]-n[0];break;default:a=e-1,l=t}let c=.5*(i-t),h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,m=this._weightNext,f=(i-t)/(n-t),v=f*f,g=v*f,y=-d*g+2*d*v-d*f,x=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*f+1,b=(-1-m)*g+(1.5+m)*v+.5*f,S=m*g-m*v;for(let P=0;P!==o;++P)s[P]=y*a[h+P]+x*a[c+P]+b*a[l+P]+S*a[u+P];return s}},dl=class extends gr{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(n-t),u=1-h;for(let d=0;d!==o;++d)s[d]=a[c+d]*u+a[l+d]*h;return s}},eu=class extends gr{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e){return this.copySampleValue_(e-1)}},qi=class{constructor(e,t,i,n){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=No(t,this.TimeBufferType),this.values=No(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:No(e.times,Array),values:No(e.values,Array)};let n=e.getInterpolation();n!==e.DefaultInterpolation&&(i.interpolation=n)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new eu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new dl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Qh(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Es:t=this.InterpolantFactoryMethodDiscrete;break;case As:t=this.InterpolantFactoryMethodLinear;break;case ec:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(e===this.DefaultInterpolation)throw new Error(i);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Es;case this.InterpolantFactoryMethodLinear:return As;case this.InterpolantFactoryMethodSmooth:return ec}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]*=e}return this}trim(e,t){let i=this.times,n=i.length,s=0,a=n-1;for(;s!==n&&i[s]<e;)++s;for(;a!==-1&&i[a]>t;)--a;if(++a,s!==0||a!==n){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=i.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!=0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,n=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(n!==void 0&&Cv(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===ec,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o];if(c!==e[o+1]&&(o!==1||c!==e[0]))if(n)l=!0;else{let h=o*i,u=h-i,d=h+i;for(let m=0;m!==i;++m){let f=t[h+m];if(f!==t[u+m]||f!==t[d+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,u=a*i;for(let d=0;d!==i;++d)t[u+d]=t[h+d]}++a}}if(s>0){e[a]=e[s];for(let o=s*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=new this.constructor(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}};qi.prototype.TimeBufferType=Float32Array,qi.prototype.ValueBufferType=Float32Array,qi.prototype.DefaultInterpolation=As;var sr=class extends qi{constructor(e,t,i){super(e,t,i)}};sr.prototype.ValueTypeName="bool",sr.prototype.ValueBufferType=Array,sr.prototype.DefaultInterpolation=Es,sr.prototype.InterpolantFactoryMethodLinear=void 0,sr.prototype.InterpolantFactoryMethodSmooth=void 0;var ml=class extends qi{};ml.prototype.ValueTypeName="color";var gn=class extends qi{};gn.prototype.ValueTypeName="number";var tu=class extends gr{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(n-t),c=e*o;for(let h=c+o;c!==h;c+=4)Me.slerpFlat(s,0,a,c-o,a,c,l);return s}},Bi=class extends qi{InterpolantFactoryMethodLinear(e){return new tu(this.times,this.values,this.getValueSize(),e)}};Bi.prototype.ValueTypeName="quaternion",Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var ar=class extends qi{constructor(e,t,i){super(e,t,i)}};ar.prototype.ValueTypeName="string",ar.prototype.ValueBufferType=Array,ar.prototype.DefaultInterpolation=Es,ar.prototype.InterpolantFactoryMethodLinear=void 0,ar.prototype.InterpolantFactoryMethodSmooth=void 0;var Yn=class extends qi{};Yn.prototype.ValueTypeName="vector";var _r=class{constructor(e="",t=-1,i=[],n=2500){this.name=e,this.tracks=i,this.duration=t,this.blendMode=n,this.uuid=Xi(),this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,n=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Lv(i[a]).scale(n));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){let t=[],i=e.tracks,n={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,a=i.length;s!==a;++s)t.push(qi.toJSON(i[s]));return n}static CreateFromMorphTargetSequence(e,t,i,n){let s=t.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=Pv(l);l=sp(l,1,h),c=sp(c,1,h),n||l[0]!==0||(l.push(s),c.push(c[0])),a.push(new gn(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let n=e;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===t)return i[n];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let n={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],d=n[u];d||(n[u]=d=[]),d.push(c)}}let a=[];for(let o in n)a.push(this.CreateFromMorphTargetSequence(o,n[o],t,i));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let i=function(h,u,d,m,f){if(d.length!==0){let v=[],g=[];Dp(d,v,g,m),v.length!==0&&f.push(new h(u,v,g))}},n=[],s=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let h=0;h<c.length;h++){let u=c[h].keys;if(u&&u.length!==0)if(u[0].morphTargets){let d={},m;for(m=0;m<u.length;m++)if(u[m].morphTargets)for(let f=0;f<u[m].morphTargets.length;f++)d[u[m].morphTargets[f]]=-1;for(let f in d){let v=[],g=[];for(let y=0;y!==u[m].morphTargets.length;++y){let x=u[m];v.push(x.time),g.push(x.morphTarget===f?1:0)}n.push(new gn(".morphTargetInfluence["+f+"]",v,g))}l=d.length*a}else{let d=".bones["+t[h].name+"]";i(Yn,d+".position",u,"pos",n),i(Bi,d+".quaternion",u,"rot",n),i(Yn,d+".scale",u,"scl",n)}}return n.length===0?null:new this(s,l,n,o)}resetDuration(){let e=0;for(let t=0,i=this.tracks.length;t!==i;++t){let n=this.tracks[t];e=Math.max(e,n.times[n.times.length-1])}return this.duration=e,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}};function Lv(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=function(t){switch(t.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return gn;case"vector":case"vector2":case"vector3":case"vector4":return Yn;case"color":return ml;case"quaternion":return Bi;case"bool":case"boolean":return sr;case"string":return ar}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+t)}(r.type);if(r.times===void 0){let t=[],i=[];Dp(r.keys,t,i,"value"),r.times=t,r.values=i}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}var or={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(this.files[r]=e)},get:function(r){if(this.enabled!==!1)return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}},iu=class{constructor(e,t,i){let n=this,s,a=!1,o=0,l=0,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.itemStart=function(h){l++,a===!1&&n.onStart!==void 0&&n.onStart(h,o,l),a=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,l),o===l&&(a=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return s?s(h):h},this.setURLModifier=function(h){return s=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let m=c[u],f=c[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return f}return null}}},Iv=new iu,Zn=class{constructor(e){this.manager=e!==void 0?e:Iv,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(n,s){i.load(e,n,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Zn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vn={},nu=class extends Error{constructor(e,t){super(e),this.response=t}},La=class extends Zn{constructor(e){super(e)}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=or.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Vn[e]!==void 0)return void Vn[e].push({onLoad:t,onProgress:i,onError:n});Vn[e]=[],Vn[e].push({onLoad:t,onProgress:i,onError:n});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Vn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),m=d?parseInt(d):0,f=m!==0,v=0,g=new ReadableStream({start(y){(function x(){u.read().then(({done:b,value:S})=>{if(b)y.close();else{v+=S.byteLength;let P=new ProgressEvent("progress",{lengthComputable:f,loaded:v,total:m});for(let C=0,O=h.length;C<O;C++){let F=h[C];F.onProgress&&F.onProgress(P)}y.enqueue(S),x()}},b=>{y.error(b)})})()}});return new Response(g)}throw new nu(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o===void 0)return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),u=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(u);return c.arrayBuffer().then(m=>d.decode(m))}}}).then(c=>{or.add(e,c);let h=Vn[e];delete Vn[e];for(let u=0,d=h.length;u<d;u++){let m=h[u];m.onLoad&&m.onLoad(c)}}).catch(c=>{let h=Vn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Vn[e];for(let u=0,d=h.length;u<d;u++){let m=h[u];m.onError&&m.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}};var Ia=class extends Zn{constructor(e){super(e)}load(e,t,i,n){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=or.get(e);if(a!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a;let o=ya("img");function l(){h(),or.add(e,this),t&&t(this),s.manager.itemEnd(e)}function c(u){h(),n&&n(u),s.manager.itemError(e),s.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}};var pl=class extends Zn{constructor(e){super(e)}load(e,t,i,n){let s=new li,a=new Ia(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},i,n),s}},Ns=class extends Mt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},fl=class extends Ns{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},kc=new Pe,ap=new T,op=new T,Na=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pe(512,512),this.map=null,this.mapPass=null,this.matrix=new Pe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ls,this._frameExtents=new pe(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;ap.setFromMatrixPosition(e.matrixWorld),t.position.copy(ap),op.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(op),t.updateMatrixWorld(),kc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(kc),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(kc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),this.mapSize.x===512&&this.mapSize.y===512||(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ru=class extends Na{constructor(){super(new ti(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,i=2*Cs*e.angle*this.focus,n=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;i===t.fov&&n===t.aspect&&s===t.far||(t.fov=i,t.aspect=n,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},gl=class extends Ns{constructor(e,t,i=0,n=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.distance=i,this.angle=n,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new ru}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},lp=new Pe,ca=new T,Uc=new T,su=class extends Na{constructor(){super(new ti(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new pe(4,2),this._viewportCount=6,this._viewports=[new Tt(2,1,1,1),new Tt(0,1,1,1),new Tt(3,1,1,1),new Tt(1,1,1,1),new Tt(3,0,1,1),new Tt(1,0,1,1)],this._cubeDirections=[new T(1,0,0),new T(-1,0,0),new T(0,0,1),new T(0,0,-1),new T(0,1,0),new T(0,-1,0)],this._cubeUps=[new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,0,1),new T(0,0,-1)]}updateMatrices(e,t=0){let i=this.camera,n=this.matrix,s=e.distance||i.far;s!==i.far&&(i.far=s,i.updateProjectionMatrix()),ca.setFromMatrixPosition(e.matrixWorld),i.position.copy(ca),Uc.copy(i.position),Uc.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(Uc),i.updateMatrixWorld(),n.makeTranslation(-ca.x,-ca.y,-ca.z),lp.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(lp)}},_l=class extends Ns{constructor(e,t,i=0,n=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new su}get power(){return 4*this.intensity*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},au=class extends Na{constructor(){super(new Is(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Xr=class extends Ns{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mt.DEFAULT_UP),this.updateMatrix(),this.target=new Mt,this.shadow=new au}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var vr=class{static decodeText(e){if(console.warn("THREE.LoaderUtils: decodeText() has been deprecated with r165 and will be removed with r175. Use TextDecoder instead."),typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let i=0,n=e.length;i<n;i++)t+=String.fromCharCode(e[i]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var vl=class extends Zn{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let s=this,a=or.get(e);if(a!==void 0)return s.manager.itemStart(e),a.then?void a.then(c=>{t&&t(c),s.manager.itemEnd(e)}).catch(c=>{n&&n(c)}):(setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a);let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(c){return or.add(e,c),t&&t(c),s.manager.itemEnd(e),c}).catch(function(c){n&&n(c),or.remove(e),s.manager.itemError(e),s.manager.itemEnd(e)});or.add(e,l),s.manager.itemStart(e)}};var hb=new Pe,ub=new Pe,db=new Pe;var yl=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=cp(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=cp();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function cp(){return performance.now()}var mb=new T,pb=new Me,fb=new T,gb=new T;var _b=new T,vb=new Me,yb=new T,xb=new T;var ou=class{constructor(e,t,i){let n,s,a;switch(this.binding=e,this.valueSize=i,t){case"quaternion":n=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(6*i),this._workIndex=5;break;case"string":case"bool":n=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(5*i);break;default:n=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(5*i)}this._mixBufferRegion=n,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let i=this.buffer,n=this.valueSize,s=e*n+n,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==n;++o)i[s+o]=i[o];a=t}else{a+=t;let o=t/a;this._mixBufferRegion(i,s,0,o,n)}this.cumulativeWeight=a}accumulateAdditive(e){let t=this.buffer,i=this.valueSize,n=i*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,n,0,e,i),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,i=this.buffer,n=e*t+t,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=t*this._origIndex;this._mixBufferRegion(i,n,l,1-s,t)}a>0&&this._mixBufferRegionAdditive(i,n,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(i[l]!==i[l+t]){o.setValue(i,n);break}}saveOriginalState(){let e=this.binding,t=this.buffer,i=this.valueSize,n=i*this._origIndex;e.getValue(t,n);for(let s=i,a=n;s!==a;++s)t[s]=t[n+s%i];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=3*this.valueSize;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let i=e;i<t;i++)this.buffer[i]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let i=0;i<this.valueSize;i++)this.buffer[t+i]=this.buffer[e+i]}_select(e,t,i,n,s){if(n>=.5)for(let a=0;a!==s;++a)e[t+a]=e[i+a]}_slerp(e,t,i,n){Me.slerpFlat(e,t,e,t,e,i,n)}_slerpAdditive(e,t,i,n,s){let a=this._workIndex*s;Me.multiplyQuaternionsFlat(e,a,e,t,e,i),Me.slerpFlat(e,t,e,t,e,a,n)}_lerp(e,t,i,n,s){let a=1-n;for(let o=0;o!==s;++o){let l=t+o;e[l]=e[l]*a+e[i+o]*n}}_lerpAdditive(e,t,i,n,s){for(let a=0;a!==s;++a){let o=t+a;e[o]=e[o]+e[i+a]*n}}},wu="\\[\\]\\.:\\/",Nv=new RegExp("["+wu+"]","g"),Oc="[^"+wu+"]",kv="[^"+wu.replace("\\.","")+"]",Uv=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",Oc)+/(WCOD+)?/.source.replace("WCOD",kv)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Oc)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Oc)+"$"),Ov=["material","materials","bones","map"],Nt=class r{constructor(e,t,i){this.path=t,this.parsedPath=i||r.parseTrackName(t),this.node=r.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new r.Composite(e,t,i):new r(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Nv,"")}static parseTrackName(e){let t=Uv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);Ov.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},n=i(e.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)e[t++]=i[n]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,n=t.propertyName,s=t.propertyIndex;if(e||(e=r.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);e=e.material.materials;break;case"bones":if(!e.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);e=e.material.map;break;default:if(e[i]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);e=e[i]}if(c!==void 0){if(e[c]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);e=e[c]}}let a=e[n];if(a===void 0){let c=t.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",e)}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!e.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!e.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Nt.Composite=class{constructor(r,e,t){let i=t||Nt.parseTrackName(e);this._targetGroup=r,this._bindings=r.subscribe_(e,i)}getValue(r,e){this.bind();let t=this._targetGroup.nCachedObjects_,i=this._bindings[t];i!==void 0&&i.getValue(r,e)}setValue(r,e){let t=this._bindings;for(let i=this._targetGroup.nCachedObjects_,n=t.length;i!==n;++i)t[i].setValue(r,e)}bind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].bind()}unbind(){let r=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=r.length;e!==t;++e)r[e].unbind()}},Nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Nt.prototype.GetterByBindingType=[Nt.prototype._getValue_direct,Nt.prototype._getValue_array,Nt.prototype._getValue_arrayElement,Nt.prototype._getValue_toArray],Nt.prototype.SetterByBindingTypeAndVersioning=[[Nt.prototype._setValue_direct,Nt.prototype._setValue_direct_setNeedsUpdate,Nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_array,Nt.prototype._setValue_array_setNeedsUpdate,Nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_arrayElement,Nt.prototype._setValue_arrayElement_setNeedsUpdate,Nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_fromArray,Nt.prototype._setValue_fromArray_setNeedsUpdate,Nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var lu=class{constructor(e,t,i=null,n=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=i,this.blendMode=n;let s=t.tracks,a=s.length,o=new Array(a),l={endingStart:gs,endingEnd:gs};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=2201,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,i){if(e.fadeOut(t),this.fadeIn(t),i){let n=this._clip.duration,s=e._clip.duration,a=s/n,o=n/s;e.warp(1,a,t),this.warp(o,1,t)}return this}crossFadeTo(e,t,i){return e.crossFadeFrom(this,t,i)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,i){let n=this._mixer,s=n.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=n._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+i,c[0]=e/a,c[1]=t/a,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,i,n){if(!this.enabled)return void this._updateWeight(e);let s=this._startTime;if(s!==null){let l=(e-s)*i;l<0||i===0?t=0:(this._startTime=null,t=i*l)}t*=this._updateTimeScale(e);let a=this._updateTime(t),o=this._updateWeight(e);if(o>0){let l=this._interpolants,c=this._propertyBindings;if(this.blendMode===g_)for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);else for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(n,o)}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let i=this._weightInterpolant;if(i!==null){let n=i.evaluate(e)[0];t*=n,e>i.parameterPositions[1]&&(this.stopFading(),n===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let i=this._timeScaleInterpolant;i!==null&&(t*=i.evaluate(e)[0],e>i.parameterPositions[1]&&(this.stopWarping(),t===0?this.paused=!0:this.timeScale=t))}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,i=this.loop,n=this.time+e,s=this._loopCount,a=i===2202;if(e===0)return s===-1||!a||1&~s?n:t-n;if(i===2200){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(n>=t)n=t;else{if(!(n<0)){this.time=n;break e}n=0}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(s===-1&&(e>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),n>=t||n<0){let o=Math.floor(n/t);n-=t*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,n=e>0?t:0,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=n,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=n;if(a&&!(1&~s))return t-n}return n}_setEndings(e,t,i){let n=this._interpolantSettings;i?(n.endingStart=_s,n.endingEnd=_s):(n.endingStart=e?this.zeroSlopeAtStart?_s:gs:Bo,n.endingEnd=t?this.zeroSlopeAtEnd?_s:gs:Bo)}_scheduleFading(e,t,i){let n=this._mixer,s=n.time,a=this._weightInterpolant;a===null&&(a=n._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=t,o[1]=s+e,l[1]=i,this}},Dv=new Float32Array(1),xl=class extends jn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(e,t){let i=e._localRoot||this._root,n=e._clip.tracks,s=n.length,a=e._propertyBindings,o=e._interpolants,l=i.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==s;++u){let d=n[u],m=d.name,f=h[m];if(f!==void 0)++f.referenceCount,a[u]=f;else{if(f=a[u],f!==void 0){f._cacheIndex===null&&(++f.referenceCount,this._addInactiveBinding(f,l,m));continue}let v=t&&t._propertyBindings[u].binding.parsedPath;f=new ou(Nt.create(i,m,v),d.ValueTypeName,d.getValueSize()),++f.referenceCount,this._addInactiveBinding(f,l,m),a[u]=f}o[u].resultBuffer=f.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let i=(e._localRoot||this._root).uuid,n=e._clip.uuid,s=this._actionsByClip[n];this._bindAction(e,s&&s.knownActions[0]),this._addInactiveAction(e,n,i)}let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];s.useCount++==0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];--s.useCount==0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,i){let n=this._actions,s=this._actionsByClip,a=s[t];if(a===void 0)a={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,s[t]=a;else{let o=a.knownActions;e._byClipCacheIndex=o.length,o.push(e)}e._cacheIndex=n.length,n.push(e),a.actionByRoot[i]=e}_removeInactiveAction(e){let t=this._actions,i=t[t.length-1],n=e._cacheIndex;i._cacheIndex=n,t[n]=i,t.pop(),e._cacheIndex=null;let s=e._clip.uuid,a=this._actionsByClip,o=a[s],l=o.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null,delete o.actionByRoot[(e._localRoot||this._root).uuid],l.length===0&&delete a[s],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let i=0,n=t.length;i!==n;++i){let s=t[i];--s.referenceCount==0&&this._removeInactiveBinding(s)}}_lendAction(e){let t=this._actions,i=e._cacheIndex,n=this._nActiveActions++,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_takeBackAction(e){let t=this._actions,i=e._cacheIndex,n=--this._nActiveActions,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_addInactiveBinding(e,t,i){let n=this._bindingsByRootAndName,s=this._bindings,a=n[t];a===void 0&&(a={},n[t]=a),a[i]=e,e._cacheIndex=s.length,s.push(e)}_removeInactiveBinding(e){let t=this._bindings,i=e.binding,n=i.rootNode.uuid,s=i.path,a=this._bindingsByRootAndName,o=a[n],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete o[s],Object.keys(o).length===0&&delete a[n]}_lendBinding(e){let t=this._bindings,i=e._cacheIndex,n=this._nActiveBindings++,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_takeBackBinding(e){let t=this._bindings,i=e._cacheIndex,n=--this._nActiveBindings,s=t[n];e._cacheIndex=n,t[n]=e,s._cacheIndex=i,t[i]=s}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,i=e[t];return i===void 0&&(i=new dl(new Float32Array(2),new Float32Array(2),1,Dv),i.__cacheIndex=t,e[t]=i),i}_takeBackControlInterpolant(e){let t=this._controlInterpolants,i=e.__cacheIndex,n=--this._nActiveControlInterpolants,s=t[n];e.__cacheIndex=n,t[n]=e,s.__cacheIndex=i,t[i]=s}clipAction(e,t,i){let n=t||this._root,s=n.uuid,a=typeof e=="string"?_r.findByName(n,e):e,o=a!==null?a.uuid:e,l=this._actionsByClip[o],c=null;if(i===void 0&&(i=a!==null?a.blendMode:f_),l!==void 0){let u=l.actionByRoot[s];if(u!==void 0&&u.blendMode===i)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new lu(this,a,t,i);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(e,t){let i=t||this._root,n=i.uuid,s=typeof e=="string"?_r.findByName(i,e):e,a=s?s.uuid:e,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[n]||null}stopAllAction(){let e=this._actions;for(let t=this._nActiveActions-1;t>=0;--t)e[t].stop();return this}update(e){e*=this.timeScale;let t=this._actions,i=this._nActiveActions,n=this.time+=e,s=Math.sign(e),a=this._accuIndex^=1;for(let c=0;c!==i;++c)t[c]._update(n,e,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,i=e.uuid,n=this._actionsByClip,s=n[i];if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete n[i]}}uncacheRoot(e){let t=e.uuid,i=this._actionsByClip;for(let s in i){let a=i[s].actionByRoot[t];a!==void 0&&(this._deactivateAction(a),this._removeInactiveAction(a))}let n=this._bindingsByRootAndName[t];if(n!==void 0)for(let s in n){let a=n[s];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){let i=this.existingAction(e,t);i!==null&&(this._deactivateAction(i),this._removeInactiveAction(i))}};var yr=class{constructor(e,t,i,n,s){this.isGLBufferAttribute=!0,this.name="",this.buffer=e,this.type=t,this.itemSize=i,this.elementSize=n,this.count=s,this.version=0}set needsUpdate(e){e===!0&&this.version++}setBuffer(e){return this.buffer=e,this}setType(e,t){return this.type=e,this.elementSize=t,this}setItemSize(e){return this.itemSize=e,this}setCount(e){return this.count=e,this}},hp=new Pe,ka=class{constructor(e,t,i=0,n=1/0){this.ray=new Hr(e,t),this.near=i,this.far=n,this.camera=null,this.layers=new xa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return hp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(hp),this}intersectObject(e,t=!0,i=[]){return cu(e,this,i,t),i.sort(up),i}intersectObjects(e,t=!0,i=[]){for(let n=0,s=e.length;n<s;n++)cu(e[n],this,i,t);return i.sort(up),i}};function up(r,e){return r.distance-e.distance}function cu(r,e,t,i){let n=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(n=!1),n===!0&&i===!0){let s=r.children;for(let a=0,o=s.length;a<o;a++)cu(s[a],e,t,!0)}}var Mb=new pe;var bb=new T,Sb=new T;var wb=new T;var Tb=new T,Eb=new Pe,Ab=new Pe;var Rb=new T,Cb=new Ae,Pb=new Ae;var Ml=class extends $i{constructor(e=10,t=10,i=4473924,n=8947848){i=new Ae(i),n=new Ae(n);let s=t/2,a=e/t,o=e/2,l=[],c=[];for(let u=0,d=0,m=-o;u<=t;u++,m+=a){l.push(-o,0,m,o,0,m),l.push(m,0,-o,m,0,o);let f=u===s?i:n;f.toArray(c,d),d+=3,f.toArray(c,d),d+=3,f.toArray(c,d),d+=3,f.toArray(c,d),d+=3}let h=new et;h.setAttribute("position",new Xe(l,3)),h.setAttribute("color",new Xe(c,3)),super(h,new Ti({vertexColors:!0,toneMapped:!1})),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};var Lb=new T,Ib=new T,Nb=new T;var kb=new T,Ub=new Ma;var Ob=new ii;var Db=new T;var bl=class extends $i{constructor(e=1){let t=[0,0,0,e,0,0,0,0,0,0,e,0,0,0,0,0,0,e],i=new et;i.setAttribute("position",new Xe(t,3)),i.setAttribute("color",new Xe([1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],3)),super(i,new Ti({vertexColors:!0,toneMapped:!1})),this.type="AxesHelper"}setColors(e,t,i){let n=new Ae,s=this.geometry.attributes.color.array;return n.set(e),n.toArray(s,0),n.toArray(s,3),n.set(t),n.toArray(s,6),n.toArray(s,9),n.set(i),n.toArray(s,12),n.toArray(s,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){this.geometry.dispose(),this.material.dispose()}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Sn}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Sn);function Tu(r,e){if(e===wp)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(e===Oa||e===wl){let t=r.getIndex();if(t===null){let a=[],o=r.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);r.setIndex(a),t=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}let i=t.count-2,n=[];if(e===Oa)for(let a=1;a<=i;a++)n.push(t.getX(0)),n.push(t.getX(a)),n.push(t.getX(a+1));else for(let a=0;a<i;a++)a%2===0?(n.push(t.getX(a)),n.push(t.getX(a+1)),n.push(t.getX(a+2))):(n.push(t.getX(a+2)),n.push(t.getX(a+1)),n.push(t.getX(a)));n.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let s=r.clone();return s.setIndex(n),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),r}var Yr=class extends Zn{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Iu(t)}),this.register(function(t){return new Nu(t)}),this.register(function(t){return new Hu(t)}),this.register(function(t){return new Gu(t)}),this.register(function(t){return new Wu(t)}),this.register(function(t){return new Uu(t)}),this.register(function(t){return new Ou(t)}),this.register(function(t){return new Du(t)}),this.register(function(t){return new Fu(t)}),this.register(function(t){return new Lu(t)}),this.register(function(t){return new Bu(t)}),this.register(function(t){return new ku(t)}),this.register(function(t){return new zu(t)}),this.register(function(t){return new Vu(t)}),this.register(function(t){return new Cu(t)}),this.register(function(t){return new ju(t)}),this.register(function(t){return new Xu(t)})}load(e,t,i,n){let s=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=vr.extractUrlBase(e);a=vr.resolveURL(c,this.path)}else a=vr.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){n?n(c):console.error(c),s.manager.itemError(e),s.manager.itemEnd(e)},l=new La(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{s.parse(c,a,function(h){t(h),s.manager.itemEnd(e)},o)}catch(h){o(h)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,n){let s,a={},o={},l=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Hp){try{a[mt.KHR_BINARY_GLTF]=new qu(e)}catch(u){n&&n(u);return}s=JSON.parse(a[mt.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){n&&n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new ed(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){let u=s.extensionsUsed[h],d=s.extensionsRequired||[];switch(u){case mt.KHR_MATERIALS_UNLIT:a[u]=new Pu;break;case mt.KHR_DRACO_MESH_COMPRESSION:a[u]=new Yu(s,this.dracoLoader);break;case mt.KHR_TEXTURE_TRANSFORM:a[u]=new Zu;break;case mt.KHR_MESH_QUANTIZATION:a[u]=new $u;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,n)}parseAsync(e,t){let i=this;return new Promise(function(n,s){i.parse(e,t,n,s)})}};function Fv(){let r={};return{get:function(e){return r[e]},add:function(e,t){r[e]=t},remove:function(e){delete r[e]},removeAll:function(){r={}}}}var mt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Cu=class{constructor(e){this.parser=e,this.name=mt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,n=t.length;i<n;i++){let s=t[i];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,n=t.cache.get(i);if(n)return n;let s=t.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],c,h=new Ae(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],xi);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Xr(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new _l(h),c.distance=u;break;case"spot":c=new gl(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,$n(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),n=Promise.resolve(c),t.cache.add(i,n),n}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,s=i.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},Pu=class{constructor(){this.name=mt.KHR_MATERIALS_UNLIT}getMaterialType(){return yi}extendParams(e,t,i){let n=[];e.color=new Ae(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let a=s.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],xi),e.opacity=a[3]}s.baseColorTexture!==void 0&&n.push(i.assignTexture(e,"map",s.baseColorTexture,Xt))}return Promise.all(n)}},Lu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=n.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}},Iu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&s.push(i.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&s.push(i.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(s.push(i.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new pe(o,o)}return Promise.all(s)}},Nu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_DISPERSION}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=n.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}},ku=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&s.push(i.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&s.push(i.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(s)}},Uu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_SHEEN}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[];t.sheenColor=new Ae(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=n.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],xi)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&s.push(i.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Xt)),a.sheenRoughnessTexture!==void 0&&s.push(i.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(s)}},Ou=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&s.push(i.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(s)}},Du=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_VOLUME}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&s.push(i.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ae().setRGB(o[0],o[1],o[2],xi),Promise.all(s)}},Fu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_IOR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=n.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}},Bu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_SPECULAR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&s.push(i.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ae().setRGB(o[0],o[1],o[2],xi),a.specularColorTexture!==void 0&&s.push(i.assignTexture(t,"specularColorMap",a.specularColorTexture,Xt)),Promise.all(s)}},Vu=class{constructor(e){this.parser=e,this.name=mt.EXT_MATERIALS_BUMP}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&s.push(i.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(s)}},zu=class{constructor(e){this.parser=e,this.name=mt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ei}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let s=[],a=n.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&s.push(i.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(s)}},Hu=class{constructor(e){this.parser=e,this.name=mt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,n=i.textures[e];if(!n.extensions||!n.extensions[this.name])return null;let s=n.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,a)}},Gu=class{constructor(e){this.parser=e,this.name=mt.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){let t=this.name,i=this.parser,n=i.json,s=n.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return i.loadTextureImage(e,a.source,l);if(n.extensionsRequired&&n.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return i.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},Wu=class{constructor(e){this.parser=e,this.name=mt.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){let t=this.name,i=this.parser,n=i.json,s=n.textures[e];if(!s.extensions||!s.extensions[t])return null;let a=s.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return i.loadTextureImage(e,a.source,l);if(n.extensionsRequired&&n.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return i.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){let t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}},ju=class{constructor(e){this.name=mt.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let n=i.extensions[this.name],s=this.parser.getDependency("buffer",n.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){let l=n.byteOffset||0,c=n.byteLength||0,h=n.count,u=n.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,n.mode,n.filter).then(function(m){return m.buffer}):a.ready.then(function(){let m=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(m),h,u,d,n.mode,n.filter),m})})}else return null}},Xu=class{constructor(e){this.name=mt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let n=t.meshes[i.mesh];for(let c of n.primitives)if(c.mode!==Qi.TRIANGLES&&c.mode!==Qi.TRIANGLE_STRIP&&c.mode!==Qi.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,m=[];for(let f of u){let v=new Pe,g=new T,y=new Me,x=new T(1,1,1),b=new Jo(f.geometry,f.material,d);for(let S=0;S<d;S++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&y.fromBufferAttribute(l.ROTATION,S),l.SCALE&&x.fromBufferAttribute(l.SCALE,S),b.setMatrixAt(S,v.compose(g,y,x));for(let S in l)if(S==="_COLOR_0"){let P=l[S];b.instanceColor=new Gr(P.array,P.itemSize,P.normalized)}else S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"&&f.geometry.setAttribute(S,l[S]);Mt.prototype.copy.call(b,f),this.parser.assignFinalMaterial(b),m.push(b)}return h.isGroup?(h.clear(),h.add(...m),h):m[0]}))}},Hp="glTF",Da=12,Fp={JSON:1313821514,BIN:5130562},qu=class{constructor(e){this.name=mt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Da),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Hp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let n=this.header.length-Da,s=new DataView(e,Da),a=0;for(;a<n;){let o=s.getUint32(a,!0);a+=4;let l=s.getUint32(a,!0);if(a+=4,l===Fp.JSON){let c=new Uint8Array(e,Da+a,o);this.content=i.decode(c)}else if(l===Fp.BIN){let c=Da+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Yu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=mt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,n=this.dracoLoader,s=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=Ju[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=Ju[h]||h.toLowerCase();if(a[h]!==void 0){let d=i.accessors[e.attributes[h]],m=Us[d.componentType];c[u]=m.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",s).then(function(h){return new Promise(function(u,d){n.decodeDracoFile(h,function(m){for(let f in m.attributes){let v=m.attributes[f],g=l[f];g!==void 0&&(v.normalized=g)}u(m)},o,c,xi,d)})})}},Zu=class{constructor(){this.name=mt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},$u=class{constructor(){this.name=mt.KHR_MESH_QUANTIZATION}},Rl=class extends gr{constructor(e,t,i,n){super(e,t,i,n)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=e*n*3+n;for(let a=0;a!==n;a++)t[a]=i[s+a];return t}interpolate_(e,t,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=n-t,u=(i-t)/h,d=u*u,m=d*u,f=e*c,v=f-c,g=-2*m+3*d,y=m-d,x=1-g,b=y-d+u;for(let S=0;S!==o;S++){let P=a[v+S+o],C=a[v+S+l]*h,O=a[f+S+o],F=a[f+S]*h;s[S]=x*P+b*C+g*O+y*F}return s}},Bv=new Me,Ku=class extends Rl{interpolate_(e,t,i,n){let s=super.interpolate_(e,t,i,n);return Bv.fromArray(s).normalize().toArray(s),s}},Qi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Us={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Bp={9728:Ci,9729:Fi,9984:du,9985:ua,9986:fs,9987:Hn},Vp={33071:Vr,33648:ga,10497:Wn},Eu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ju={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},xr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Vv={CUBICSPLINE:void 0,LINEAR:As,STEP:Es},Au={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function zv(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new Tn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:hu})),r.DefaultMaterial}function qr(r,e,t){for(let i in t.extensions)r[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function $n(r,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(r.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Hv(r,e,t){let i=!1,n=!1,s=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(i=!0),u.NORMAL!==void 0&&(n=!0),u.COLOR_0!==void 0&&(s=!0),i&&n&&s)break}if(!i&&!n&&!s)return Promise.resolve(r);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(i){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):r.attributes.position;a.push(d)}if(n){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):r.attributes.normal;o.push(d)}if(s){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):r.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return i&&(r.morphAttributes.position=h),n&&(r.morphAttributes.normal=u),s&&(r.morphAttributes.color=d),r.morphTargetsRelative=!0,r})}function Gv(r,e){if(r.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)r.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(r.morphTargetInfluences.length===t.length){r.morphTargetDictionary={};for(let i=0,n=t.length;i<n;i++)r.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Wv(r){let e,t=r.extensions&&r.extensions[mt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Ru(t.attributes):e=r.indices+":"+Ru(r.attributes)+":"+r.mode,r.targets!==void 0)for(let i=0,n=r.targets.length;i<n;i++)e+=":"+Ru(r.targets[i]);return e}function Ru(r){let e="",t=Object.keys(r).sort();for(let i=0,n=t.length;i<n;i++)e+=t[i]+":"+r[t[i]]+";";return e}function Qu(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function jv(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":r.search(/\.ktx2($|\?)/i)>0||r.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Xv=new Pe,ed=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Fv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,n=-1,s=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);n=i&&l?parseInt(l[1],10):-1,s=o.indexOf("Firefox")>-1,a=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&n<17||s&&a<98?this.textureLoader=new pl(this.options.manager):this.textureLoader=new vl(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new La(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,n=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][n.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:n.asset,parser:i,userData:{}};return qr(s,o,n),$n(o,n),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let n=0,s=t.length;n<s;n++){let a=t[n].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let n=0,s=e.length;n<s;n++){let a=e[n];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let n=i.clone(),s=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())s(h,o.children[c])};return s(i,n),n.name+="_instance_"+e.uses[t]++,n}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let n=e(t[i]);if(n)return n}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let n=0;n<t.length;n++){let s=e(t[n]);s&&i.push(s)}return i}getDependency(e,t){let i=e+":"+t,n=this.cache.get(i);if(!n){switch(e){case"scene":n=this.loadScene(t);break;case"node":n=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":n=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":n=this.loadAccessor(t);break;case"bufferView":n=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":n=this.loadBuffer(t);break;case"material":n=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":n=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":n=this.loadSkin(t);break;case"animation":n=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":n=this.loadCamera(t);break;default:if(n=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!n)throw new Error("Unknown type: "+e);break}this.cache.add(i,n)}return n}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,n=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(n.map(function(s,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[mt.KHR_BINARY_GLTF].body);let n=this.options;return new Promise(function(s,a){i.load(vr.resolveURL(t.uri,n.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let n=t.byteLength||0,s=t.byteOffset||0;return i.slice(s,s+n)})}loadAccessor(e){let t=this,i=this.json,n=this.json.accessors[e];if(n.bufferView===void 0&&n.sparse===void 0){let a=Eu[n.type],o=Us[n.componentType],l=n.normalized===!0,c=new o(n.count*a);return Promise.resolve(new Qe(c,a,l))}let s=[];return n.bufferView!==void 0?s.push(this.getDependency("bufferView",n.bufferView)):s.push(null),n.sparse!==void 0&&(s.push(this.getDependency("bufferView",n.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",n.sparse.values.bufferView))),Promise.all(s).then(function(a){let o=a[0],l=Eu[n.type],c=Us[n.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=n.byteOffset||0,m=n.bufferView!==void 0?i.bufferViews[n.bufferView].byteStride:void 0,f=n.normalized===!0,v,g;if(m&&m!==u){let y=Math.floor(d/m),x="InterleavedBuffer:"+n.bufferView+":"+n.componentType+":"+y+":"+n.count,b=t.cache.get(x);b||(v=new c(o,y*m,n.count*m/h),b=new dr(v,m/h),t.cache.add(x,b)),g=new mr(b,l,d%m/h,f)}else o===null?v=new c(n.count*l):v=new c(o,d,n.count*l),g=new Qe(v,l,f);if(n.sparse!==void 0){let y=Eu.SCALAR,x=Us[n.sparse.indices.componentType],b=n.sparse.indices.byteOffset||0,S=n.sparse.values.byteOffset||0,P=new x(a[1],b,n.sparse.count*y),C=new c(a[2],S,n.sparse.count*l);o!==null&&(g=new Qe(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let O=0,F=P.length;O<F;O++){let E=P[O];if(g.setX(E,C[O*l]),l>=2&&g.setY(E,C[O*l+1]),l>=3&&g.setZ(E,C[O*l+2]),l>=4&&g.setW(E,C[O*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=f}return g})}loadTexture(e){let t=this.json,i=this.options,s=t.textures[e].source,a=t.images[s],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,i){let n=this,s=this.json,a=s.textures[e],o=s.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(s.samplers||{})[a.sampler]||{};return h.magFilter=Bp[d.magFilter]||Fi,h.minFilter=Bp[d.minFilter]||Hn,h.wrapS=Vp[d.wrapS]||Wn,h.wrapT=Vp[d.wrapT]||Wn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Ci&&h.minFilter!==Fi,n.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,n=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(u=>u.clone());let a=n.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(u){c=!0;let d=new Blob([u],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let h=Promise.resolve(l).then(function(u){return new Promise(function(d,m){let f=d;t.isImageBitmapLoader===!0&&(f=function(v){let g=new li(v);g.needsUpdate=!0,d(g)}),t.load(vr.resolveURL(u,s.path),f,void 0,m)})}).then(function(u){return c===!0&&o.revokeObjectURL(l),$n(u,a),u.userData.mimeType=a.mimeType||jv(a.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),u});return this.sourceCache[e]=h,h}assignTexture(e,t,i,n){let s=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),s.extensions[mt.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[mt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=s.associations.get(a);a=s.extensions[mt.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,l)}}return n!==void 0&&(a.colorSpace=n),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,n=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new Sa,wi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new Ti,wi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(n||s||a){let o="ClonedMaterial:"+i.uuid+":";n&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),s&&(l.vertexColors=!0),a&&(l.flatShading=!0),n&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return Tn}loadMaterial(e){let t=this,i=this.json,n=this.extensions,s=i.materials[e],a,o={},l=s.extensions||{},c=[];if(l[mt.KHR_MATERIALS_UNLIT]){let u=n[mt.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,s,t))}else{let u=s.pbrMetallicRoughness||{};if(o.color=new Ae(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],xi),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Xt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=Ji);let h=s.alphaMode||Au.OPAQUE;if(h===Au.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Au.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==yi&&(c.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new pe(1,1),s.normalTexture.scale!==void 0)){let u=s.normalTexture.scale;o.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&a!==yi&&(c.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==yi){let u=s.emissiveFactor;o.emissive=new Ae().setRGB(u[0],u[1],u[2],xi)}return s.emissiveTexture!==void 0&&a!==yi&&c.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,Xt)),Promise.all(c).then(function(){let u=new a(o);return s.name&&(u.name=s.name),$n(u,s),t.associations.set(u,{materials:e}),s.extensions&&qr(n,u,s),u})}createUniqueName(e){let t=Nt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,n=this.primitiveCache;function s(o){return i[mt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return zp(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=Wv(c),u=n[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[mt.KHR_DRACO_MESH_COMPRESSION]?d=s(c):d=zp(new et,c,t),n[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,n=this.extensions,s=i.meshes[e],a=s.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?zv(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let m=0,f=h.length;m<f;m++){let v=h[m],g=a[m],y,x=c[m];if(g.mode===Qi.TRIANGLES||g.mode===Qi.TRIANGLE_STRIP||g.mode===Qi.TRIANGLE_FAN||g.mode===void 0)y=s.isSkinnedMesh===!0?new pr(v,x):new ft(v,x),y.isSkinnedMesh===!0&&y.normalizeSkinWeights(),g.mode===Qi.TRIANGLE_STRIP?y.geometry=Tu(y.geometry,wl):g.mode===Qi.TRIANGLE_FAN&&(y.geometry=Tu(y.geometry,Oa));else if(g.mode===Qi.LINES)y=new $i(v,x);else if(g.mode===Qi.LINE_STRIP)y=new fr(v,x);else if(g.mode===Qi.LINE_LOOP)y=new tl(v,x);else if(g.mode===Qi.POINTS)y=new il(v,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(y.geometry.morphAttributes).length>0&&Gv(y,s),y.name=t.createUniqueName(s.name||"mesh_"+e),$n(y,s),g.extensions&&qr(n,y,g),t.assignFinalMaterial(y),u.push(y)}for(let m=0,f=u.length;m<f;m++)t.associations.set(u[m],{meshes:e,primitives:m});if(u.length===1)return s.extensions&&qr(n,u[0],s),u[0];let d=new dt;s.extensions&&qr(n,d,s),t.associations.set(d,{meshes:e});for(let m=0,f=u.length;m<f;m++)d.add(u[m]);return d})}loadCamera(e){let t,i=this.json.cameras[e],n=i[i.type];if(!n){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new ti(We.radToDeg(n.yfov),n.aspectRatio||1,n.znear||1,n.zfar||2e6):i.type==="orthographic"&&(t=new Is(-n.xmag,n.xmag,n.ymag,-n.ymag,n.znear,n.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),$n(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let n=0,s=t.joints.length;n<s;n++)i.push(this._loadNodeShallow(t.joints[n]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(n){let s=n.pop(),a=n,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new Pe;s!==null&&d.fromArray(s.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Zi(o,l)})}loadAnimation(e){let t=this.json,i=this,n=t.animations[e],s=n.name?n.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=n.channels.length;u<d;u++){let m=n.channels[u],f=n.samplers[m.sampler],v=m.target,g=v.node,y=n.parameters!==void 0?n.parameters[f.input]:f.input,x=n.parameters!==void 0?n.parameters[f.output]:f.output;v.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",y)),l.push(this.getDependency("accessor",x)),c.push(f),h.push(v))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],m=u[1],f=u[2],v=u[3],g=u[4],y=[];for(let x=0,b=d.length;x<b;x++){let S=d[x],P=m[x],C=f[x],O=v[x],F=g[x];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let E=i._createAnimationTracks(S,P,C,O,F);if(E)for(let R=0;R<E.length;R++)y.push(E[R])}return new _r(s,void 0,y)})}createNodeMesh(e){let t=this.json,i=this,n=t.nodes[e];return n.mesh===void 0?null:i.getDependency("mesh",n.mesh).then(function(s){let a=i._getNodeRef(i.meshCache,n.mesh,s);return n.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=n.weights.length;l<c;l++)o.morphTargetInfluences[l]=n.weights[l]}),a})}loadNode(e){let t=this.json,i=this,n=t.nodes[e],s=i._loadNodeShallow(e),a=[],o=n.children||[];for(let c=0,h=o.length;c<h;c++)a.push(i.getDependency("node",o[c]));let l=n.skin===void 0?Promise.resolve(null):i.getDependency("skin",n.skin);return Promise.all([s,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(m){m.isSkinnedMesh&&m.bind(d,Xv)});for(let m=0,f=u.length;m<f;m++)h.add(u[m]);return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,n=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],a=s.name?n.createUniqueName(s.name):"",o=[],l=n._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),s.camera!==void 0&&o.push(n.getDependency("camera",s.camera).then(function(c){return n._getNodeRef(n.cameraCache,s.camera,c)})),n._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(s.isBone===!0?h=new ba:c.length>1?h=new dt:c.length===1?h=c[0]:h=new Mt,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(s.name&&(h.userData.name=s.name,h.name=a),$n(h,s),s.extensions&&qr(i,h,s),s.matrix!==void 0){let u=new Pe;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);return n.associations.has(h)||n.associations.set(h,{}),n.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],n=this,s=new dt;i.name&&(s.name=n.createUniqueName(i.name)),$n(s,i),i.extensions&&qr(t,s,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(n.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++)s.add(l[h]);let c=h=>{let u=new Map;for(let[d,m]of n.associations)(d instanceof wi||d instanceof li)&&u.set(d,m);return h.traverse(d=>{let m=n.associations.get(d);m!=null&&u.set(d,m)}),u};return n.associations=c(s),s})}_createAnimationTracks(e,t,i,n,s){let a=[],o=e.name?e.name:e.uuid,l=[];xr[s.path]===xr.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(o);let c;switch(xr[s.path]){case xr.weights:c=gn;break;case xr.rotation:c=Bi;break;case xr.position:case xr.scale:c=Yn;break;default:switch(i.itemSize){case 1:c=gn;break;case 2:case 3:default:c=Yn;break}break}let h=n.interpolation!==void 0?Vv[n.interpolation]:As,u=this._getArrayFromAccessor(i);for(let d=0,m=l.length;d<m;d++){let f=new c(l[d]+"."+xr[s.path],t.array,u,h);n.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(f),a.push(f)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=Qu(t.constructor),n=new Float32Array(t.length);for(let s=0,a=t.length;s<a;s++)n[s]=t[s]*i;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let n=this instanceof Bi?Ku:Rl;return new n(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function qv(r,e,t){let i=e.attributes,n=new ii;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(n.set(new T(l[0],l[1],l[2]),new T(c[0],c[1],c[2])),o.normalized){let h=Qu(Us[o.componentType]);n.min.multiplyScalar(h),n.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let s=e.targets;if(s!==void 0){let o=new T,l=new T;for(let c=0,h=s.length;c<h;c++){let u=s[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],m=d.min,f=d.max;if(m!==void 0&&f!==void 0){if(l.setX(Math.max(Math.abs(m[0]),Math.abs(f[0]))),l.setY(Math.max(Math.abs(m[1]),Math.abs(f[1]))),l.setZ(Math.max(Math.abs(m[2]),Math.abs(f[2]))),d.normalized){let v=Qu(Us[d.componentType]);l.multiplyScalar(v)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}n.expandByVector(o)}r.boundingBox=n;let a=new Pi;n.getCenter(a.center),a.radius=n.min.distanceTo(n.max)/2,r.boundingSphere=a}function zp(r,e,t){let i=e.attributes,n=[];function s(a,o){return t.getDependency("accessor",a).then(function(l){r.setAttribute(o,l)})}for(let a in i){let o=Ju[a]||a.toLowerCase();o in r.attributes||n.push(s(i[a],o))}if(e.indices!==void 0&&!r.index){let a=t.getDependency("accessor",e.indices).then(function(o){r.setIndex(o)});n.push(a)}return pt.workingColorSpace!==xi&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${pt.workingColorSpace}" not supported.`),$n(r,e),qv(r,e,t),Promise.all(n).then(function(){return e.targets!==void 0?Hv(r,e.targets,t):r})}var Cl=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),St=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),Gp=class extends Mt{constructor(r){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${r}`,this.expressionName=r,this.type="VRMExpression",this.visible=!1}get binds(){return this._binds}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.outputWeight?1:0:this.overrideBlink==="blend"?this.outputWeight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.outputWeight?1:0:this.overrideLookAt==="blend"?this.outputWeight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.outputWeight?1:0:this.overrideMouth==="blend"?this.outputWeight:0}get outputWeight(){return this.isBinary?this.weight>.5?1:0:this.weight}addBind(r){this._binds.push(r)}deleteBind(r){let e=this._binds.indexOf(r);e>=0&&this._binds.splice(e,1)}applyWeight(r){var e;let t=this.outputWeight;t*=(e=r?.multiplier)!=null?e:1,this.isBinary&&t<1&&(t=0),this._binds.forEach(i=>i.applyWeight(t))}clearAppliedWeight(){this._binds.forEach(r=>r.clearAppliedWeight())}};function Ef(r,e,t){var i,n;let s=r.parser.json,a=(i=s.nodes)==null?void 0:i[e];if(a==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;let o=a.mesh;if(o==null)return null;let l=(n=s.meshes)==null?void 0:n[o];if(l==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${o}] of glTF but the mesh doesn't exist`),null;let c=l.primitives.length,h=[];return t.traverse(u=>{h.length<c&&u.isMesh&&h.push(u)}),h}function Wp(r,e){return St(this,null,function*(){let t=yield r.parser.getDependency("node",e);return Ef(r,e,t)})}function jp(r){return St(this,null,function*(){let e=yield r.parser.getDependencies("node"),t=new Map;return e.forEach((i,n)=>{let s=Ef(r,n,i);s!=null&&t.set(n,s)}),t})}var md={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};function Af(r){return Math.max(Math.min(r,1),0)}var Xp=class Rf{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){let e={},t=new Set(Object.values(md));return Object.entries(this._expressionMap).forEach(([i,n])=>{t.has(i)&&(e[i]=n)}),e}get customExpressionMap(){let e={},t=new Set(Object.values(md));return Object.entries(this._expressionMap).forEach(([i,n])=>{t.has(i)||(e[i]=n)}),e}copy(e){return this._expressions.concat().forEach(t=>{this.unregisterExpression(t)}),e._expressions.forEach(t=>{this.registerExpression(t)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new Rf().copy(this)}getExpression(e){var t;return(t=this._expressionMap[e])!=null?t:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){let t=this._expressions.indexOf(e);t===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(t,1),delete this._expressionMap[e.expressionName]}getValue(e){var t;let i=this.getExpression(e);return(t=i?.weight)!=null?t:null}setValue(e,t){let i=this.getExpression(e);i&&(i.weight=Af(t))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){let t=this.getExpression(e);return t?`${t.name}.weight`:null}update(){let e=this._calculateWeightMultipliers();this._expressions.forEach(t=>{t.clearAppliedWeight()}),this._expressions.forEach(t=>{let i=1,n=t.expressionName;this.blinkExpressionNames.indexOf(n)!==-1&&(i*=e.blink),this.lookAtExpressionNames.indexOf(n)!==-1&&(i*=e.lookAt),this.mouthExpressionNames.indexOf(n)!==-1&&(i*=e.mouth),t.applyWeight({multiplier:i})})}_calculateWeightMultipliers(){let e=1,t=1,i=1;return this._expressions.forEach(n=>{e-=n.overrideBlinkAmount,t-=n.overrideLookAtAmount,i-=n.overrideMouthAmount}),e=Math.max(0,e),t=Math.max(0,t),i=Math.max(0,i),{blink:e,lookAt:t,mouth:i}}},Fa={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",MatcapColor:"matcapColor",RimColor:"rimColor",OutlineColor:"outlineColor"},Yv={_Color:Fa.Color,_EmissionColor:Fa.EmissionColor,_ShadeColor:Fa.ShadeColor,_RimColor:Fa.RimColor,_OutlineColor:Fa.OutlineColor},Zv=new Ae,Cf=class Pf{constructor({material:e,type:t,targetValue:i,targetAlpha:n}){this.material=e,this.type=t,this.targetValue=i,this.targetAlpha=n??1;let s=this._initColorBindState(),a=this._initAlphaBindState();this._state={color:s,alpha:a}}applyWeight(e){let{color:t,alpha:i}=this._state;if(t!=null){let{propertyName:n,deltaValue:s}=t,a=this.material[n];a?.add(Zv.copy(s).multiplyScalar(e))}if(i!=null){let{propertyName:n,deltaValue:s}=i;this.material[n]!=null&&(this.material[n]+=s*e)}}clearAppliedWeight(){let{color:e,alpha:t}=this._state;if(e!=null){let{propertyName:i,initialValue:n}=e,s=this.material[i];s?.copy(n)}if(t!=null){let{propertyName:i,initialValue:n}=t;this.material[i]!=null&&(this.material[i]=n)}}_initColorBindState(){var e,t,i;let{material:n,type:s,targetValue:a}=this,o=this._getPropertyNameMap(),l=(t=(e=o?.[s])==null?void 0:e[0])!=null?t:null;if(l==null)return console.warn(`Tried to add a material color bind to the material ${(i=n.name)!=null?i:"(no name)"}, the type ${s} but the material or the type is not supported.`),null;let c=n[l].clone(),h=new Ae(a.r-c.r,a.g-c.g,a.b-c.b);return{propertyName:l,initialValue:c,deltaValue:h}}_initAlphaBindState(){var e,t,i;let{material:n,type:s,targetAlpha:a}=this,o=this._getPropertyNameMap(),l=(t=(e=o?.[s])==null?void 0:e[1])!=null?t:null;if(l==null&&a!==1)return console.warn(`Tried to add a material alpha bind to the material ${(i=n.name)!=null?i:"(no name)"}, the type ${s} but the material or the type does not support alpha.`),null;if(l==null)return null;let c=n[l],h=a-c;return{propertyName:l,initialValue:c,deltaValue:h}}_getPropertyNameMap(){var e,t;return(t=(e=Object.entries(Pf._propertyNameMapMap).find(([i])=>this.material[i]===!0))==null?void 0:e[1])!=null?t:null}};Cf._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};var qp=Cf,Ol=class{constructor({primitives:r,index:e,weight:t}){this.primitives=r,this.index=e,this.weight=t}applyWeight(r){this.primitives.forEach(e=>{var t;((t=e.morphTargetInfluences)==null?void 0:t[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*r)})}clearAppliedWeight(){this.primitives.forEach(r=>{var e;((e=r.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(r.morphTargetInfluences[this.index]=0)})}},Yp=new pe,Lf=class If{constructor({material:e,scale:t,offset:i}){var n,s;this.material=e,this.scale=t,this.offset=i;let a=(n=Object.entries(If._propertyNamesMap).find(([o])=>e[o]===!0))==null?void 0:n[1];a==null?(console.warn(`Tried to add a texture transform bind to the material ${(s=e.name)!=null?s:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],a.forEach(o=>{var l;let c=(l=e[o])==null?void 0:l.clone();if(!c)return null;e[o]=c;let h=c.offset.clone(),u=c.repeat.clone(),d=i.clone().sub(h),m=t.clone().sub(u);this._properties.push({name:o,initialOffset:h,deltaOffset:d,initialScale:u,deltaScale:m})}))}applyWeight(e){this._properties.forEach(t=>{let i=this.material[t.name];i!==void 0&&(i.offset.add(Yp.copy(t.deltaOffset).multiplyScalar(e)),i.repeat.add(Yp.copy(t.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{let t=this.material[e.name];t!==void 0&&(t.offset.copy(e.initialOffset),t.repeat.copy(e.initialScale))})}};Lf._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};var Zp=Lf,$v=new Set(["1.0","1.0-beta"]),Nf=class kf{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return St(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return St(this,null,function*(){let t=yield this._v1Import(e);return t||(yield this._v0Import(e))||null})}_v1Import(e){return St(this,null,function*(){var t,i;let n=this.parser.json;if(((t=n.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))===-1)return null;let s=(i=n.extensions)==null?void 0:i.VRMC_vrm;if(!s)return null;let a=s.specVersion;if(!$v.has(a))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let o=s.expressions;if(!o)return null;let l=new Set(Object.values(md)),c=new Map;o.preset!=null&&Object.entries(o.preset).forEach(([u,d])=>{if(d!=null){if(!l.has(u)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${u}" detected. Ignoring the expression`);return}c.set(u,d)}}),o.custom!=null&&Object.entries(o.custom).forEach(([u,d])=>{if(l.has(u)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${u}". Ignoring the expression`);return}c.set(u,d)});let h=new Xp;return yield Promise.all(Array.from(c.entries()).map(u=>St(this,[u],function*([d,m]){var f,v,g,y,x,b,S;let P=new Gp(d);if(e.scene.add(P),P.isBinary=(f=m.isBinary)!=null?f:!1,P.overrideBlink=(v=m.overrideBlink)!=null?v:"none",P.overrideLookAt=(g=m.overrideLookAt)!=null?g:"none",P.overrideMouth=(y=m.overrideMouth)!=null?y:"none",(x=m.morphTargetBinds)==null||x.forEach(C=>St(this,null,function*(){var O;if(C.node===void 0||C.index===void 0)return;let F=yield Wp(e,C.node),E=C.index;if(!F.every(R=>Array.isArray(R.morphTargetInfluences)&&E<R.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${m.name} attempts to index morph #${E} but not found.`);return}P.addBind(new Ol({primitives:F,index:E,weight:(O=C.weight)!=null?O:1}))})),m.materialColorBinds||m.textureTransformBinds){let C=[];e.scene.traverse(O=>{let F=O.material;F&&(Array.isArray(F)?C.push(...F):C.push(F))}),(b=m.materialColorBinds)==null||b.forEach(O=>St(this,null,function*(){C.filter(F=>{var E;let R=(E=this.parser.associations.get(F))==null?void 0:E.materials;return O.material===R}).forEach(F=>{P.addBind(new qp({material:F,type:O.type,targetValue:new Ae().fromArray(O.targetValue),targetAlpha:O.targetValue[3]}))})})),(S=m.textureTransformBinds)==null||S.forEach(O=>St(this,null,function*(){C.filter(F=>{var E;let R=(E=this.parser.associations.get(F))==null?void 0:E.materials;return O.material===R}).forEach(F=>{var E,R;P.addBind(new Zp({material:F,offset:new pe().fromArray((E=O.offset)!=null?E:[0,0]),scale:new pe().fromArray((R=O.scale)!=null?R:[1,1])}))})}))}h.registerExpression(P)}))),h})}_v0Import(e){return St(this,null,function*(){var t;let i=this.parser.json,n=(t=i.extensions)==null?void 0:t.VRM;if(!n)return null;let s=n.blendShapeMaster;if(!s)return null;let a=new Xp,o=s.blendShapeGroups;if(!o)return a;let l=new Set;return yield Promise.all(o.map(c=>St(this,null,function*(){var h;let u=c.presetName,d=u!=null&&kf.v0v1PresetNameMap[u]||null,m=d??c.name;if(m==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(l.has(m)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${u} has duplicated entries. Ignoring the expression`);return}l.add(m);let f=new Gp(m);e.scene.add(f),f.isBinary=(h=c.isBinary)!=null?h:!1,c.binds&&c.binds.forEach(g=>St(this,null,function*(){var y;if(g.mesh===void 0||g.index===void 0)return;let x=[];if((y=i.nodes)==null||y.forEach((S,P)=>{S.mesh===g.mesh&&x.push(P)}),x.length===0){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to bind a morph target to the mesh #${g.mesh} but the mesh is not found or not used in the scene. Ignoring the bind.`);return}let b=g.index;yield Promise.all(x.map(S=>St(this,null,function*(){var P;let C=yield Wp(e,S);if(!C.every(O=>Array.isArray(O.morphTargetInfluences)&&b<O.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${b}th morph but not found.`);return}f.addBind(new Ol({primitives:C,index:b,weight:.01*((P=g.weight)!=null?P:100)}))})))}));let v=c.materialValues;v&&v.length!==0&&v.forEach(g=>{if(g.materialName===void 0||g.propertyName===void 0||g.targetValue===void 0)return;let y=[];e.scene.traverse(b=>{if(b.material){let S=b.material;Array.isArray(S)?y.push(...S.filter(P=>(P.name===g.materialName||P.name===g.materialName+" (Outline)")&&y.indexOf(P)===-1)):S.name===g.materialName&&y.indexOf(S)===-1&&y.push(S)}});let x=g.propertyName;y.forEach(b=>{if(x==="_MainTex_ST"){let P=new pe(g.targetValue[0],g.targetValue[1]),C=new pe(g.targetValue[2],g.targetValue[3]);C.y=1-C.y-P.y,f.addBind(new Zp({material:b,scale:P,offset:C}));return}let S=Yv[x];if(S){f.addBind(new qp({material:b,type:S,targetValue:new Ae().fromArray(g.targetValue),targetAlpha:g.targetValue[3]}));return}console.warn(x+" is not supported")})}),a.registerExpression(f)}))),a})}};Nf.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};var Kv=Nf;var yd=class Vs{constructor(e,t){this._firstPersonOnlyLayer=Vs.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=Vs.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=t}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(t=>({meshes:t.meshes.concat(),type:t.type})),this}clone(){return new Vs(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=Vs.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:t=Vs.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=t,this.meshAnnotations.forEach(i=>{i.meshes.forEach(n=>{i.type==="firstPersonOnly"?(n.layers.set(this._firstPersonOnlyLayer),n.traverse(s=>s.layers.set(this._firstPersonOnlyLayer))):i.type==="thirdPersonOnly"?(n.layers.set(this._thirdPersonOnlyLayer),n.traverse(s=>s.layers.set(this._thirdPersonOnlyLayer))):i.type==="auto"&&this._createHeadlessModel(n)})}),this._initializedLayers=!0)}_excludeTriangles(e,t,i,n){let s=0;if(t!=null&&t.length>0)for(let a=0;a<e.length;a+=3){let o=e[a],l=e[a+1],c=e[a+2],h=t[o],u=i[o];if(h[0]>0&&n.includes(u[0])||h[1]>0&&n.includes(u[1])||h[2]>0&&n.includes(u[2])||h[3]>0&&n.includes(u[3]))continue;let d=t[l],m=i[l];if(d[0]>0&&n.includes(m[0])||d[1]>0&&n.includes(m[1])||d[2]>0&&n.includes(m[2])||d[3]>0&&n.includes(m[3]))continue;let f=t[c],v=i[c];f[0]>0&&n.includes(v[0])||f[1]>0&&n.includes(v[1])||f[2]>0&&n.includes(v[2])||f[3]>0&&n.includes(v[3])||(e[s++]=o,e[s++]=l,e[s++]=c)}return s}_createErasedMesh(e,t){let i=new pr(e.geometry.clone(),e.material);i.name=`${e.name}(erase)`,i.frustumCulled=e.frustumCulled,i.layers.set(this._firstPersonOnlyLayer);let n=i.geometry,s=n.getAttribute("skinIndex"),a=s instanceof yr?[]:s.array,o=[];for(let v=0;v<a.length;v+=4)o.push([a[v],a[v+1],a[v+2],a[v+3]]);let l=n.getAttribute("skinWeight"),c=l instanceof yr?[]:l.array,h=[];for(let v=0;v<c.length;v+=4)h.push([c[v],c[v+1],c[v+2],c[v+3]]);let u=n.getIndex();if(!u)throw new Error("The geometry doesn't have an index buffer");let d=Array.from(u.array),m=this._excludeTriangles(d,h,o,t),f=[];for(let v=0;v<m;v++)f[v]=d[v];return n.setIndex(f),e.onBeforeRender&&(i.onBeforeRender=e.onBeforeRender),i.bind(new Zi(e.skeleton.bones,e.skeleton.boneInverses),new Pe),i}_createHeadlessModelForSkinnedMesh(e,t){let i=[];if(t.skeleton.bones.forEach((s,a)=>{this._isEraseTarget(s)&&i.push(a)}),!i.length){t.layers.enable(this._thirdPersonOnlyLayer),t.layers.enable(this._firstPersonOnlyLayer);return}t.layers.set(this._thirdPersonOnlyLayer);let n=this._createErasedMesh(t,i);e.add(n)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer));else{let t=new dt;t.name=`_headless_${e.name}`,t.layers.set(this._firstPersonOnlyLayer),e.parent.add(t),e.children.filter(i=>i.type==="SkinnedMesh").forEach(i=>{let n=i;this._createHeadlessModelForSkinnedMesh(t,n)})}else if(e.type==="SkinnedMesh"){let t=e;this._createHeadlessModelForSkinnedMesh(e.parent,t)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};yd.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;yd.DEFAULT_THIRDPERSON_ONLY_LAYER=10;var $p=yd,Jv=new Set(["1.0","1.0-beta"]),Qv=class{get name(){return"VRMFirstPersonLoaderPlugin"}constructor(r){this.parser=r}afterRoot(r){return St(this,null,function*(){let e=r.userData.vrmHumanoid;if(e!==null){if(e===void 0)throw new Error("VRMFirstPersonLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");r.userData.vrmFirstPerson=yield this._import(r,e)}})}_import(r,e){return St(this,null,function*(){if(e==null)return null;let t=yield this._v1Import(r,e);return t||(yield this._v0Import(r,e))||null})}_v1Import(r,e){return St(this,null,function*(){var t,i;let n=this.parser.json;if(((t=n.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))===-1)return null;let s=(i=n.extensions)==null?void 0:i.VRMC_vrm;if(!s)return null;let a=s.specVersion;if(!Jv.has(a))return console.warn(`VRMFirstPersonLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let o=s.firstPerson,l=[],c=yield jp(r);return Array.from(c.entries()).forEach(([h,u])=>{var d,m;let f=(d=o?.meshAnnotations)==null?void 0:d.find(v=>v.node===h);l.push({meshes:u,type:(m=f?.type)!=null?m:"auto"})}),new $p(e,l)})}_v0Import(r,e){return St(this,null,function*(){var t;let i=this.parser.json,n=(t=i.extensions)==null?void 0:t.VRM;if(!n)return null;let s=n.firstPerson;if(!s)return null;let a=[],o=yield jp(r);return Array.from(o.entries()).forEach(([l,c])=>{let h=i.nodes[l],u=s.meshAnnotations?s.meshAnnotations.find(d=>d.mesh===h.mesh):void 0;a.push({meshes:c,type:this._convertV0FlagToV1Type(u?.firstPersonFlag)})}),new $p(e,a)})}_convertV0FlagToV1Type(r){return r==="FirstPersonOnly"?"firstPersonOnly":r==="ThirdPersonOnly"?"thirdPersonOnly":r==="Both"?"both":"auto"}};var Kp=new T,Jp=new T,ey=new Me,Qp=class extends dt{constructor(r){super(),this.vrmHumanoid=r,this._boneAxesMap=new Map,Object.values(r.humanBones).forEach(e=>{let t=new bl(1);t.matrixAutoUpdate=!1,t.material.depthTest=!1,t.material.depthWrite=!1,this.add(t),this._boneAxesMap.set(e,t)})}dispose(){Array.from(this._boneAxesMap.values()).forEach(r=>{r.geometry.dispose(),r.material.dispose()})}updateMatrixWorld(r){Array.from(this._boneAxesMap.entries()).forEach(([e,t])=>{e.node.updateWorldMatrix(!0,!1),e.node.matrixWorld.decompose(Kp,ey,Jp);let i=Kp.set(.1,.1,.1).divide(Jp);t.matrix.copy(e.node.matrixWorld).scale(i)}),super.updateMatrixWorld(r)}},td=["hips","spine","chest","upperChest","neck","head","leftEye","rightEye","jaw","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftThumbMetacarpal","leftThumbProximal","leftThumbDistal","leftIndexProximal","leftIndexIntermediate","leftIndexDistal","leftMiddleProximal","leftMiddleIntermediate","leftMiddleDistal","leftRingProximal","leftRingIntermediate","leftRingDistal","leftLittleProximal","leftLittleIntermediate","leftLittleDistal","rightThumbMetacarpal","rightThumbProximal","rightThumbDistal","rightIndexProximal","rightIndexIntermediate","rightIndexDistal","rightMiddleProximal","rightMiddleIntermediate","rightMiddleDistal","rightRingProximal","rightRingIntermediate","rightRingDistal","rightLittleProximal","rightLittleIntermediate","rightLittleDistal"];var ty={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};function Uf(r){return r.invert?r.invert():r.inverse(),r}var Zr=new T,$r=new Me,pd=class{constructor(r){this.humanBones=r,this.restPose=this.getAbsolutePose()}getAbsolutePose(){let r={};return Object.keys(this.humanBones).forEach(e=>{let t=e,i=this.getBoneNode(t);i&&(Zr.copy(i.position),$r.copy(i.quaternion),r[t]={position:Zr.toArray(),rotation:$r.toArray()})}),r}getPose(){let r={};return Object.keys(this.humanBones).forEach(e=>{let t=e,i=this.getBoneNode(t);if(!i)return;Zr.set(0,0,0),$r.identity();let n=this.restPose[t];n!=null&&n.position&&Zr.fromArray(n.position).negate(),n!=null&&n.rotation&&Uf($r.fromArray(n.rotation)),Zr.add(i.position),$r.premultiply(i.quaternion),r[t]={position:Zr.toArray(),rotation:$r.toArray()}}),r}setPose(r){Object.entries(r).forEach(([e,t])=>{let i=e,n=this.getBoneNode(i);if(!n)return;let s=this.restPose[i];s&&(t!=null&&t.position&&(n.position.fromArray(t.position),s.position&&n.position.add(Zr.fromArray(s.position))),t!=null&&t.rotation&&(n.quaternion.fromArray(t.rotation),s.rotation&&n.quaternion.multiply($r.fromArray(s.rotation))))})}resetPose(){Object.entries(this.restPose).forEach(([r,e])=>{let t=this.getBoneNode(r);t&&(e!=null&&e.position&&t.position.fromArray(e.position),e!=null&&e.rotation&&t.quaternion.fromArray(e.rotation))})}getBone(r){var e;return(e=this.humanBones[r])!=null?e:void 0}getBoneNode(r){var e,t;return(t=(e=this.humanBones[r])==null?void 0:e.node)!=null?t:null}},id=new T,iy=new Me,ny=new T,ef=class Of extends pd{static _setupTransforms(e){let t=new Mt;t.name="VRMHumanoidRig";let i={},n={},s={},a={};td.forEach(l=>{var c;let h=e.getBoneNode(l);if(h){let u=new T,d=new Me;h.updateWorldMatrix(!0,!1),h.matrixWorld.decompose(u,d,id),i[l]=u,n[l]=d,s[l]=h.quaternion.clone();let m=new Me;(c=h.parent)==null||c.matrixWorld.decompose(id,m,id),a[l]=m}});let o={};return td.forEach(l=>{var c;let h=e.getBoneNode(l);if(h){let u=i[l],d=l,m;for(;m==null&&(d=ty[d],d!=null);)m=i[d];let f=new Mt;f.name="Normalized_"+h.name,(d?(c=o[d])==null?void 0:c.node:t).add(f),f.position.copy(u),m&&f.position.sub(m),o[l]={node:f}}}),{rigBones:o,root:t,parentWorldRotations:a,boneRotations:s}}constructor(e){let{rigBones:t,root:i,parentWorldRotations:n,boneRotations:s}=Of._setupTransforms(e);super(t),this.original=e,this.root=i,this._parentWorldRotations=n,this._boneRotations=s}update(){td.forEach(e=>{let t=this.original.getBoneNode(e);if(t!=null){let i=this.getBoneNode(e),n=this._parentWorldRotations[e],s=iy.copy(n).invert(),a=this._boneRotations[e];if(t.quaternion.copy(i.quaternion).multiply(n).premultiply(s).multiply(a),e==="hips"){let o=i.getWorldPosition(ny);t.parent.updateWorldMatrix(!0,!1);let l=t.parent.matrixWorld,c=o.applyMatrix4(l.invert());t.position.copy(c)}}})}},tf=class Df{get restPose(){return console.warn("VRMHumanoid: restPose is deprecated. Use either rawRestPose or normalizedRestPose instead."),this.rawRestPose}get rawRestPose(){return this._rawHumanBones.restPose}get normalizedRestPose(){return this._normalizedHumanBones.restPose}get humanBones(){return this._rawHumanBones.humanBones}get rawHumanBones(){return this._rawHumanBones.humanBones}get normalizedHumanBones(){return this._normalizedHumanBones.humanBones}get normalizedHumanBonesRoot(){return this._normalizedHumanBones.root}constructor(e,t){var i;this.autoUpdateHumanBones=(i=t?.autoUpdateHumanBones)!=null?i:!0,this._rawHumanBones=new pd(e),this._normalizedHumanBones=new ef(this._rawHumanBones)}copy(e){return this.autoUpdateHumanBones=e.autoUpdateHumanBones,this._rawHumanBones=new pd(e.humanBones),this._normalizedHumanBones=new ef(this._rawHumanBones),this}clone(){return new Df(this.humanBones,{autoUpdateHumanBones:this.autoUpdateHumanBones}).copy(this)}getAbsolutePose(){return console.warn("VRMHumanoid: getAbsolutePose() is deprecated. Use either getRawAbsolutePose() or getNormalizedAbsolutePose() instead."),this.getRawAbsolutePose()}getRawAbsolutePose(){return this._rawHumanBones.getAbsolutePose()}getNormalizedAbsolutePose(){return this._normalizedHumanBones.getAbsolutePose()}getPose(){return console.warn("VRMHumanoid: getPose() is deprecated. Use either getRawPose() or getNormalizedPose() instead."),this.getRawPose()}getRawPose(){return this._rawHumanBones.getPose()}getNormalizedPose(){return this._normalizedHumanBones.getPose()}setPose(e){return console.warn("VRMHumanoid: setPose() is deprecated. Use either setRawPose() or setNormalizedPose() instead."),this.setRawPose(e)}setRawPose(e){return this._rawHumanBones.setPose(e)}setNormalizedPose(e){return this._normalizedHumanBones.setPose(e)}resetPose(){return console.warn("VRMHumanoid: resetPose() is deprecated. Use either resetRawPose() or resetNormalizedPose() instead."),this.resetRawPose()}resetRawPose(){return this._rawHumanBones.resetPose()}resetNormalizedPose(){return this._normalizedHumanBones.resetPose()}getBone(e){return console.warn("VRMHumanoid: getBone() is deprecated. Use either getRawBone() or getNormalizedBone() instead."),this.getRawBone(e)}getRawBone(e){return this._rawHumanBones.getBone(e)}getNormalizedBone(e){return this._normalizedHumanBones.getBone(e)}getBoneNode(e){return console.warn("VRMHumanoid: getBoneNode() is deprecated. Use either getRawBoneNode() or getNormalizedBoneNode() instead."),this.getRawBoneNode(e)}getRawBoneNode(e){return this._rawHumanBones.getBoneNode(e)}getNormalizedBoneNode(e){return this._normalizedHumanBones.getBoneNode(e)}update(){this.autoUpdateHumanBones&&this._normalizedHumanBones.update()}},ry={Hips:"hips",Spine:"spine",Head:"head",LeftUpperLeg:"leftUpperLeg",LeftLowerLeg:"leftLowerLeg",LeftFoot:"leftFoot",RightUpperLeg:"rightUpperLeg",RightLowerLeg:"rightLowerLeg",RightFoot:"rightFoot",LeftUpperArm:"leftUpperArm",LeftLowerArm:"leftLowerArm",LeftHand:"leftHand",RightUpperArm:"rightUpperArm",RightLowerArm:"rightLowerArm",RightHand:"rightHand"},sy=new Set(["1.0","1.0-beta"]),nf={leftThumbProximal:"leftThumbMetacarpal",leftThumbIntermediate:"leftThumbProximal",rightThumbProximal:"rightThumbMetacarpal",rightThumbIntermediate:"rightThumbProximal"},ay=class{get name(){return"VRMHumanoidLoaderPlugin"}constructor(r,e){this.parser=r,this.helperRoot=e?.helperRoot,this.autoUpdateHumanBones=e?.autoUpdateHumanBones}afterRoot(r){return St(this,null,function*(){r.userData.vrmHumanoid=yield this._import(r)})}_import(r){return St(this,null,function*(){let e=yield this._v1Import(r);return e||(yield this._v0Import(r))||null})}_v1Import(r){return St(this,null,function*(){var e,t;let i=this.parser.json;if(((e=i.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))===-1)return null;let n=(t=i.extensions)==null?void 0:t.VRMC_vrm;if(!n)return null;let s=n.specVersion;if(!sy.has(s))return console.warn(`VRMHumanoidLoaderPlugin: Unknown VRMC_vrm specVersion "${s}"`),null;let a=n.humanoid;if(!a)return null;let o=a.humanBones.leftThumbIntermediate!=null||a.humanBones.rightThumbIntermediate!=null,l={};a.humanBones!=null&&(yield Promise.all(Object.entries(a.humanBones).map(h=>St(this,[h],function*([u,d]){let m=u,f=d.node;if(o){let g=nf[m];g!=null&&(m=g)}let v=yield this.parser.getDependency("node",f);if(v==null){console.warn(`A glTF node bound to the humanoid bone ${m} (index = ${f}) does not exist`);return}l[m]={node:v}}))));let c=new tf(this._ensureRequiredBonesExist(l),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(r.scene.add(c.normalizedHumanBonesRoot),this.helperRoot){let h=new Qp(c);this.helperRoot.add(h),h.renderOrder=this.helperRoot.renderOrder}return c})}_v0Import(r){return St(this,null,function*(){var e;let t=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!t)return null;let i=t.humanoid;if(!i)return null;let n={};i.humanBones!=null&&(yield Promise.all(i.humanBones.map(a=>St(this,null,function*(){let o=a.bone,l=a.node;if(o==null||l==null)return;if(l<0){console.warn(`A glTF node index for the humanoid bone ${o} is negative (${l}), ignoring this bone.`);return}let c=yield this.parser.getDependency("node",l);if(c==null){console.warn(`A glTF node bound to the humanoid bone ${o} (index = ${l}) does not exist`);return}let h=nf[o],u=h??o;if(n[u]!=null){console.warn(`Multiple bone entries for ${u} detected (index = ${l}), ignoring duplicated entries.`);return}n[u]={node:c}}))));let s=new tf(this._ensureRequiredBonesExist(n),{autoUpdateHumanBones:this.autoUpdateHumanBones});if(r.scene.add(s.normalizedHumanBonesRoot),this.helperRoot){let a=new Qp(s);this.helperRoot.add(a),a.renderOrder=this.helperRoot.renderOrder}return s})}_ensureRequiredBonesExist(r){let e=Object.values(ry).filter(t=>r[t]==null);if(e.length>0)throw new Error(`VRMHumanoidLoaderPlugin: These humanoid bones are required but not exist: ${e.join(", ")}`);return r}},rf=class extends et{constructor(){super(),this._currentTheta=0,this._currentRadius=0,this.theta=0,this.radius=0,this._currentTheta=0,this._currentRadius=0,this._attrPos=new Qe(new Float32Array(195),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(189),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1;this._currentTheta!==this.theta&&(this._currentTheta=this.theta,r=!0),this._currentRadius!==this.radius&&(this._currentRadius=this.radius,r=!0),r&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,0,0,0);for(let r=0;r<64;r++){let e=r/63*this._currentTheta;this._attrPos.setXYZ(r+1,this._currentRadius*Math.sin(e),0,this._currentRadius*Math.cos(e))}this._attrPos.needsUpdate=!0}_buildIndex(){for(let r=0;r<63;r++)this._attrIndex.setXYZ(r*3,0,r+1,r+2);this._attrIndex.needsUpdate=!0}},oy=class extends et{constructor(){super(),this.radius=0,this._currentRadius=0,this.tail=new T,this._currentTail=new T,this._attrPos=new Qe(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1;this._currentRadius!==this.radius&&(this._currentRadius=this.radius,r=!0),this._currentTail.equals(this.tail)||(this._currentTail.copy(this.tail),r=!0),r&&this._buildPosition()}_buildPosition(){for(let r=0;r<32;r++){let e=r/16*Math.PI;this._attrPos.setXYZ(r,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+r,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+r,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let r=0;r<32;r++){let e=(r+1)%32;this._attrIndex.setXY(r*2,r,e),this._attrIndex.setXY(64+r*2,32+r,32+e),this._attrIndex.setXY(128+r*2,64+r,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},Pl=new Me,sf=new Me,Ba=new T,af=new T,of=Math.sqrt(2)/2,ly=new Me(0,0,-of,of),cy=new T(0,1,0),hy=class extends dt{constructor(r){super(),this.matrixAutoUpdate=!1,this.vrmLookAt=r;{let e=new rf;e.radius=.5;let t=new yi({color:65280,transparent:!0,opacity:.5,side:Ji,depthTest:!1,depthWrite:!1});this._meshPitch=new ft(e,t),this.add(this._meshPitch)}{let e=new rf;e.radius=.5;let t=new yi({color:16711680,transparent:!0,opacity:.5,side:Ji,depthTest:!1,depthWrite:!1});this._meshYaw=new ft(e,t),this.add(this._meshYaw)}{let e=new oy;e.radius=.1;let t=new Ti({color:16777215,depthTest:!1,depthWrite:!1});this._lineTarget=new $i(e,t),this._lineTarget.frustumCulled=!1,this.add(this._lineTarget)}}dispose(){this._meshYaw.geometry.dispose(),this._meshYaw.material.dispose(),this._meshPitch.geometry.dispose(),this._meshPitch.material.dispose(),this._lineTarget.geometry.dispose(),this._lineTarget.material.dispose()}updateMatrixWorld(r){let e=We.DEG2RAD*this.vrmLookAt.yaw;this._meshYaw.geometry.theta=e,this._meshYaw.geometry.update();let t=We.DEG2RAD*this.vrmLookAt.pitch;this._meshPitch.geometry.theta=t,this._meshPitch.geometry.update(),this.vrmLookAt.getLookAtWorldPosition(Ba),this.vrmLookAt.getLookAtWorldQuaternion(Pl),Pl.multiply(this.vrmLookAt.getFaceFrontQuaternion(sf)),this._meshYaw.position.copy(Ba),this._meshYaw.quaternion.copy(Pl),this._meshPitch.position.copy(Ba),this._meshPitch.quaternion.copy(Pl),this._meshPitch.quaternion.multiply(sf.setFromAxisAngle(cy,e)),this._meshPitch.quaternion.multiply(ly);let{target:i,autoUpdate:n}=this.vrmLookAt;i!=null&&n&&(i.getWorldPosition(af).sub(Ba),this._lineTarget.geometry.tail.copy(af),this._lineTarget.geometry.update(),this._lineTarget.position.copy(Ba)),super.updateMatrixWorld(r)}},uy=new T,dy=new T;function fd(r,e){return r.matrixWorld.decompose(uy,e,dy),e}function Nl(r){return[Math.atan2(-r.z,r.x),Math.atan2(r.y,Math.sqrt(r.x*r.x+r.z*r.z))]}function lf(r){let e=Math.round(r/2/Math.PI);return r-2*Math.PI*e}var cf=new T(0,0,1),my=new T,py=new T,fy=new T,gy=new Me,nd=new Me,hf=new Me,_y=new Me,rd=new Ut,Ff=class Bf{constructor(e,t){this.offsetFromHeadBone=new T,this.autoUpdate=!0,this.faceFront=new T(0,0,1),this.humanoid=e,this.applier=t,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new Me)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new Ut)}getEuler(e){return e.set(We.DEG2RAD*this._pitch,We.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new Bf(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){let t=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(t.matrixWorld)}getLookAtWorldQuaternion(e){let t=this.humanoid.getRawBoneNode("head");return fd(t,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(cf)<.01)return e.copy(this._restHeadWorldQuaternion).invert();let[t,i]=Nl(this.faceFront);return rd.set(0,.5*Math.PI+t,i,"YZX"),e.setFromEuler(rd).premultiply(_y.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(nd),this.getFaceFrontQuaternion(hf),e.copy(cf).applyQuaternion(nd).applyQuaternion(hf).applyEuler(this.getEuler(rd))}lookAt(e){let t=gy.copy(this._restHeadWorldQuaternion).multiply(Uf(this.getLookAtWorldQuaternion(nd))),i=this.getLookAtWorldPosition(py),n=fy.copy(e).sub(i).applyQuaternion(t).normalize(),[s,a]=Nl(this.faceFront),[o,l]=Nl(n),c=lf(o-s),h=lf(a-l);this._yaw=We.RAD2DEG*c,this._pitch=We.RAD2DEG*h,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition(my)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};Ff.EULER_ORDER="YXZ";var vy=Ff,yy=new T(0,0,1),En=new Me,Os=new Me,en=new Ut(0,0,0,"YXZ"),kl=class{constructor(r,e,t,i,n){this.humanoid=r,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=n,this.faceFront=new T(0,0,1),this._restQuatLeftEye=new Me,this._restQuatRightEye=new Me,this._restLeftEyeParentWorldQuat=new Me,this._restRightEyeParentWorldQuat=new Me;let s=this.humanoid.getRawBoneNode("leftEye"),a=this.humanoid.getRawBoneNode("rightEye");s&&(this._restQuatLeftEye.copy(s.quaternion),fd(s.parent,this._restLeftEyeParentWorldQuat)),a&&(this._restQuatRightEye.copy(a.quaternion),fd(a.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(r,e){let t=this.humanoid.getRawBoneNode("leftEye"),i=this.humanoid.getRawBoneNode("rightEye"),n=this.humanoid.getNormalizedBoneNode("leftEye"),s=this.humanoid.getNormalizedBoneNode("rightEye");t&&(e<0?en.x=-We.DEG2RAD*this.rangeMapVerticalDown.map(-e):en.x=We.DEG2RAD*this.rangeMapVerticalUp.map(e),r<0?en.y=-We.DEG2RAD*this.rangeMapHorizontalInner.map(-r):en.y=We.DEG2RAD*this.rangeMapHorizontalOuter.map(r),En.setFromEuler(en),this._getWorldFaceFrontQuat(Os),n.quaternion.copy(Os).multiply(En).multiply(Os.invert()),En.copy(this._restLeftEyeParentWorldQuat),t.quaternion.copy(n.quaternion).multiply(En).premultiply(En.invert()).multiply(this._restQuatLeftEye)),i&&(e<0?en.x=-We.DEG2RAD*this.rangeMapVerticalDown.map(-e):en.x=We.DEG2RAD*this.rangeMapVerticalUp.map(e),r<0?en.y=-We.DEG2RAD*this.rangeMapHorizontalOuter.map(-r):en.y=We.DEG2RAD*this.rangeMapHorizontalInner.map(r),En.setFromEuler(en),this._getWorldFaceFrontQuat(Os),s.quaternion.copy(Os).multiply(En).multiply(Os.invert()),En.copy(this._restRightEyeParentWorldQuat),i.quaternion.copy(s.quaternion).multiply(En).premultiply(En.invert()).multiply(this._restQuatRightEye))}lookAt(r){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=We.RAD2DEG*r.y,t=We.RAD2DEG*r.x;this.applyYawPitch(e,t)}_getWorldFaceFrontQuat(r){if(this.faceFront.distanceToSquared(yy)<.01)return r.identity();let[e,t]=Nl(this.faceFront);return en.set(0,.5*Math.PI+e,t,"YZX"),r.setFromEuler(en)}};kl.type="bone";var gd=class{constructor(r,e,t,i,n){this.expressions=r,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=n}applyYawPitch(r,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),r<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-r))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(r)))}lookAt(r){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=We.RAD2DEG*r.y,t=We.RAD2DEG*r.x;this.applyYawPitch(e,t)}};gd.type="expression";var uf=class{constructor(r,e){this.inputMaxValue=r,this.outputScale=e}map(r){return this.outputScale*Af(r/this.inputMaxValue)}},xy=new Set(["1.0","1.0-beta"]),Ll=.01,My=class{get name(){return"VRMLookAtLoaderPlugin"}constructor(r,e){this.parser=r,this.helperRoot=e?.helperRoot}afterRoot(r){return St(this,null,function*(){let e=r.userData.vrmHumanoid;if(e===null)return;if(e===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmHumanoid is undefined. VRMHumanoidLoaderPlugin have to be used first");let t=r.userData.vrmExpressionManager;if(t!==null){if(t===void 0)throw new Error("VRMLookAtLoaderPlugin: vrmExpressionManager is undefined. VRMExpressionLoaderPlugin have to be used first");r.userData.vrmLookAt=yield this._import(r,e,t)}})}_import(r,e,t){return St(this,null,function*(){if(e==null||t==null)return null;let i=yield this._v1Import(r,e,t);return i||(yield this._v0Import(r,e,t))||null})}_v1Import(r,e,t){return St(this,null,function*(){var i,n,s;let a=this.parser.json;if(((i=a.extensionsUsed)==null?void 0:i.indexOf("VRMC_vrm"))===-1)return null;let o=(n=a.extensions)==null?void 0:n.VRMC_vrm;if(!o)return null;let l=o.specVersion;if(!xy.has(l))return console.warn(`VRMLookAtLoaderPlugin: Unknown VRMC_vrm specVersion "${l}"`),null;let c=o.lookAt;if(!c)return null;let h=c.type==="expression"?1:10,u=this._v1ImportRangeMap(c.rangeMapHorizontalInner,h),d=this._v1ImportRangeMap(c.rangeMapHorizontalOuter,h),m=this._v1ImportRangeMap(c.rangeMapVerticalDown,h),f=this._v1ImportRangeMap(c.rangeMapVerticalUp,h),v;c.type==="expression"?v=new gd(t,u,d,m,f):v=new kl(e,u,d,m,f);let g=this._importLookAt(e,v);return g.offsetFromHeadBone.fromArray((s=c.offsetFromHeadBone)!=null?s:[0,.06,0]),g})}_v1ImportRangeMap(r,e){var t,i;let n=(t=r?.inputMaxValue)!=null?t:90,s=(i=r?.outputScale)!=null?i:e;return n<Ll&&(console.warn("VRMLookAtLoaderPlugin: inputMaxValue of a range map is too small. Consider reviewing the range map!"),n=Ll),new uf(n,s)}_v0Import(r,e,t){return St(this,null,function*(){var i,n,s,a;let o=(i=this.parser.json.extensions)==null?void 0:i.VRM;if(!o)return null;let l=o.firstPerson;if(!l)return null;let c=l.lookAtTypeName==="BlendShape"?1:10,h=this._v0ImportDegreeMap(l.lookAtHorizontalInner,c),u=this._v0ImportDegreeMap(l.lookAtHorizontalOuter,c),d=this._v0ImportDegreeMap(l.lookAtVerticalDown,c),m=this._v0ImportDegreeMap(l.lookAtVerticalUp,c),f;l.lookAtTypeName==="BlendShape"?f=new gd(t,h,u,d,m):f=new kl(e,h,u,d,m);let v=this._importLookAt(e,f);return l.firstPersonBoneOffset?v.offsetFromHeadBone.set((n=l.firstPersonBoneOffset.x)!=null?n:0,(s=l.firstPersonBoneOffset.y)!=null?s:.06,-((a=l.firstPersonBoneOffset.z)!=null?a:0)):v.offsetFromHeadBone.set(0,.06,0),v.faceFront.set(0,0,-1),f instanceof kl&&f.faceFront.set(0,0,-1),v})}_v0ImportDegreeMap(r,e){var t,i;let n=r?.curve;JSON.stringify(n)!=="[0,0,0,1,1,1,1,0]"&&console.warn("Curves of LookAtDegreeMap defined in VRM 0.0 are not supported");let s=(t=r?.xRange)!=null?t:90,a=(i=r?.yRange)!=null?i:e;return s<Ll&&(console.warn("VRMLookAtLoaderPlugin: xRange of a degree map is too small. Consider reviewing the degree map!"),s=Ll),new uf(s,a)}_importLookAt(r,e){let t=new vy(r,e);if(this.helperRoot){let i=new hy(t);this.helperRoot.add(i),i.renderOrder=this.helperRoot.renderOrder}return t}};function by(r,e){return typeof r!="string"||r===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(r)&&(e=e.replace(/(^https?:\/\/[^/]+).*/i,"$1")),/^(https?:)?\/\//i.test(r)||/^data:.*,.*$/i.test(r)||/^blob:.*$/i.test(r)?r:e+r)}var Sy=new Set(["1.0","1.0-beta"]),wy=class{get name(){return"VRMMetaLoaderPlugin"}constructor(r,e){var t,i,n;this.parser=r,this.needThumbnailImage=(t=e?.needThumbnailImage)!=null?t:!1,this.acceptLicenseUrls=(i=e?.acceptLicenseUrls)!=null?i:["https://vrm.dev/licenses/1.0/"],this.acceptV0Meta=(n=e?.acceptV0Meta)!=null?n:!0}afterRoot(r){return St(this,null,function*(){r.userData.vrmMeta=yield this._import(r)})}_import(r){return St(this,null,function*(){let e=yield this._v1Import(r);if(e!=null)return e;let t=yield this._v0Import(r);return t??null})}_v1Import(r){return St(this,null,function*(){var e,t,i;let n=this.parser.json;if(((e=n.extensionsUsed)==null?void 0:e.indexOf("VRMC_vrm"))===-1)return null;let s=(t=n.extensions)==null?void 0:t.VRMC_vrm;if(s==null)return null;let a=s.specVersion;if(!Sy.has(a))return console.warn(`VRMMetaLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let o=s.meta;if(!o)return null;let l=o.licenseUrl;if(!new Set(this.acceptLicenseUrls).has(l))throw new Error(`VRMMetaLoaderPlugin: The license url "${l}" is not accepted`);let c;return this.needThumbnailImage&&o.thumbnailImage!=null&&(c=(i=yield this._extractGLTFImage(o.thumbnailImage))!=null?i:void 0),{metaVersion:"1",name:o.name,version:o.version,authors:o.authors,copyrightInformation:o.copyrightInformation,contactInformation:o.contactInformation,references:o.references,thirdPartyLicenses:o.thirdPartyLicenses,thumbnailImage:c,licenseUrl:o.licenseUrl,avatarPermission:o.avatarPermission,allowExcessivelyViolentUsage:o.allowExcessivelyViolentUsage,allowExcessivelySexualUsage:o.allowExcessivelySexualUsage,commercialUsage:o.commercialUsage,allowPoliticalOrReligiousUsage:o.allowPoliticalOrReligiousUsage,allowAntisocialOrHateUsage:o.allowAntisocialOrHateUsage,creditNotation:o.creditNotation,allowRedistribution:o.allowRedistribution,modification:o.modification,otherLicenseUrl:o.otherLicenseUrl}})}_v0Import(r){return St(this,null,function*(){var e;let t=(e=this.parser.json.extensions)==null?void 0:e.VRM;if(!t)return null;let i=t.meta;if(!i)return null;if(!this.acceptV0Meta)throw new Error("VRMMetaLoaderPlugin: Attempted to load VRM0.0 meta but acceptV0Meta is false");let n;return this.needThumbnailImage&&i.texture!=null&&i.texture!==-1&&(n=yield this.parser.getDependency("texture",i.texture)),{metaVersion:"0",allowedUserName:i.allowedUserName,author:i.author,commercialUssageName:i.commercialUssageName,contactInformation:i.contactInformation,licenseName:i.licenseName,otherLicenseUrl:i.otherLicenseUrl,otherPermissionUrl:i.otherPermissionUrl,reference:i.reference,sexualUssageName:i.sexualUssageName,texture:n??void 0,title:i.title,version:i.version,violentUssageName:i.violentUssageName}})}_extractGLTFImage(r){return St(this,null,function*(){var e;let t=(e=this.parser.json.images)==null?void 0:e[r];if(t==null)return console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${r}] of glTF as a thumbnail but the image doesn't exist`),null;let i=t.uri;if(t.bufferView!=null){let n=yield this.parser.getDependency("bufferView",t.bufferView),s=new Blob([n],{type:t.mimeType});i=URL.createObjectURL(s)}return i==null?(console.warn(`VRMMetaLoaderPlugin: Attempt to use images[${r}] of glTF as a thumbnail but the image couldn't load properly`),null):yield new Ia().loadAsync(by(i,this.parser.options.path)).catch(n=>(console.error(n),console.warn("VRMMetaLoaderPlugin: Failed to load a thumbnail image"),null))})}},Ty=class{constructor(r){this.scene=r.scene,this.meta=r.meta,this.humanoid=r.humanoid,this.expressionManager=r.expressionManager,this.firstPerson=r.firstPerson,this.lookAt=r.lookAt}update(r){this.humanoid.update(),this.lookAt&&this.lookAt.update(r),this.expressionManager&&this.expressionManager.update()}};var Ey=class extends Ty{constructor(r){super(r),this.materials=r.materials,this.springBoneManager=r.springBoneManager,this.nodeConstraintManager=r.nodeConstraintManager}update(r){super.update(r),this.nodeConstraintManager&&this.nodeConstraintManager.update(),this.springBoneManager&&this.springBoneManager.update(r),this.materials&&this.materials.forEach(e=>{e.update&&e.update(r)})}},Ay=Object.defineProperty,df=Object.getOwnPropertySymbols,Ry=Object.prototype.hasOwnProperty,Cy=Object.prototype.propertyIsEnumerable,mf=(r,e,t)=>e in r?Ay(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t,pf=(r,e)=>{for(var t in e||(e={}))Ry.call(e,t)&&mf(r,t,e[t]);if(df)for(var t of df(e))Cy.call(e,t)&&mf(r,t,e[t]);return r},Kr=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),Py={"":3e3,srgb:3001};function Ly(r,e){parseInt(Sn,10)>=152?r.colorSpace=e:r.encoding=Py[e]}var Iy=class{get pending(){return Promise.all(this._pendings)}constructor(r,e){this._parser=r,this._materialParams=e,this._pendings=[]}assignPrimitive(r,e){e!=null&&(this._materialParams[r]=e)}assignColor(r,e,t){if(e!=null){let i=new Ae().fromArray(e);t&&i.convertSRGBToLinear(),this._materialParams[r]=i}}assignTexture(r,e,t){return Kr(this,null,function*(){let i=Kr(this,null,function*(){if(e!=null){let n=yield this._parser.assignTexture(this._materialParams,r,e);if(n==null){console.warn("GLTFMToonMaterialParamsAssignHelper: Failed to load texture. The rendering result may be wrong");return}t&&Ly(n,"srgb")}});return this._pendings.push(i),i})}assignTextureByIndex(r,e,t){return Kr(this,null,function*(){return this.assignTexture(r,e!=null?{index:e}:void 0,t)})}},Ny=`// #define PHONG

varying vec3 vViewPosition;

#ifndef FLAT_SHADED
  varying vec3 vNormal;
#endif

#include <common>

// #include <uv_pars_vertex>
#ifdef MTOON_USE_UV
  varying vec2 vUv;

  // COMPAT: pre-r151 uses a common uvTransform
  #if THREE_VRM_THREE_REVISION < 151
    uniform mat3 uvTransform;
  #endif
#endif

// #include <uv2_pars_vertex>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    attribute vec2 uv2;
    varying vec2 vUv2;
    uniform mat3 uv2Transform;
  #endif
#endif

// #include <displacementmap_pars_vertex>
// #include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

#ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
  uniform sampler2D outlineWidthMultiplyTexture;
  uniform mat3 outlineWidthMultiplyTextureUvTransform;
#endif

uniform float outlineWidthFactor;

void main() {

  // #include <uv_vertex>
  #ifdef MTOON_USE_UV
    // COMPAT: pre-r151 uses a common uvTransform
    #if THREE_VRM_THREE_REVISION >= 151
      vUv = uv;
    #else
      vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
    #endif
  #endif

  // #include <uv2_vertex>
  // COMAPT: pre-r151 uses uv2 for lightMap and aoMap
  #if THREE_VRM_THREE_REVISION < 151
    #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
      vUv2 = ( uv2Transform * vec3( uv2, 1 ) ).xy;
    #endif
  #endif

  #include <color_vertex>

  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>

  // we need this to compute the outline properly
  objectNormal = normalize( objectNormal );

  #include <defaultnormal_vertex>

  #ifndef FLAT_SHADED // Normal computed with derivatives when FLAT_SHADED
    vNormal = normalize( transformedNormal );
  #endif

  #include <begin_vertex>

  #include <morphtarget_vertex>
  #include <skinning_vertex>
  // #include <displacementmap_vertex>
  #include <project_vertex>
  #include <logdepthbuf_vertex>
  #include <clipping_planes_vertex>

  vViewPosition = - mvPosition.xyz;

  #ifdef OUTLINE
    float worldNormalLength = length( transformedNormal );
    vec3 outlineOffset = outlineWidthFactor * worldNormalLength * objectNormal;

    #ifdef USE_OUTLINEWIDTHMULTIPLYTEXTURE
      vec2 outlineWidthMultiplyTextureUv = ( outlineWidthMultiplyTextureUvTransform * vec3( vUv, 1 ) ).xy;
      float outlineTex = texture2D( outlineWidthMultiplyTexture, outlineWidthMultiplyTextureUv ).g;
      outlineOffset *= outlineTex;
    #endif

    #ifdef OUTLINE_WIDTH_SCREEN
      outlineOffset *= vViewPosition.z / projectionMatrix[ 1 ].y;
    #endif

    gl_Position = projectionMatrix * modelViewMatrix * vec4( outlineOffset + transformed, 1.0 );

    gl_Position.z += 1E-6 * gl_Position.w; // anti-artifact magic
  #endif

  #include <worldpos_vertex>
  // #include <envmap_vertex>
  #include <shadowmap_vertex>
  #include <fog_vertex>

}`,ky=`// #define PHONG

uniform vec3 litFactor;

uniform float opacity;

uniform vec3 shadeColorFactor;
#ifdef USE_SHADEMULTIPLYTEXTURE
  uniform sampler2D shadeMultiplyTexture;
  uniform mat3 shadeMultiplyTextureUvTransform;
#endif

uniform float shadingShiftFactor;
uniform float shadingToonyFactor;

#ifdef USE_SHADINGSHIFTTEXTURE
  uniform sampler2D shadingShiftTexture;
  uniform mat3 shadingShiftTextureUvTransform;
  uniform float shadingShiftTextureScale;
#endif

uniform float giEqualizationFactor;

uniform vec3 parametricRimColorFactor;
#ifdef USE_RIMMULTIPLYTEXTURE
  uniform sampler2D rimMultiplyTexture;
  uniform mat3 rimMultiplyTextureUvTransform;
#endif
uniform float rimLightingMixFactor;
uniform float parametricRimFresnelPowerFactor;
uniform float parametricRimLiftFactor;

#ifdef USE_MATCAPTEXTURE
  uniform vec3 matcapFactor;
  uniform sampler2D matcapTexture;
  uniform mat3 matcapTextureUvTransform;
#endif

uniform vec3 emissive;
uniform float emissiveIntensity;

uniform vec3 outlineColorFactor;
uniform float outlineLightingMixFactor;

#ifdef USE_UVANIMATIONMASKTEXTURE
  uniform sampler2D uvAnimationMaskTexture;
  uniform mat3 uvAnimationMaskTextureUvTransform;
#endif

uniform float uvAnimationScrollXOffset;
uniform float uvAnimationScrollYOffset;
uniform float uvAnimationRotationPhase;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>

// #include <uv_pars_fragment>
#if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
  varying vec2 vUv;
#endif

// #include <uv2_pars_fragment>
// COMAPT: pre-r151 uses uv2 for lightMap and aoMap
#if THREE_VRM_THREE_REVISION < 151
  #if defined( USE_LIGHTMAP ) || defined( USE_AOMAP )
    varying vec2 vUv2;
  #endif
#endif

#include <map_pars_fragment>

#ifdef USE_MAP
  uniform mat3 mapUvTransform;
#endif

// #include <alphamap_pars_fragment>

#include <alphatest_pars_fragment>

#include <aomap_pars_fragment>
// #include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>

#ifdef USE_EMISSIVEMAP
  uniform mat3 emissiveMapUvTransform;
#endif

// #include <envmap_common_pars_fragment>
// #include <envmap_pars_fragment>
// #include <cube_uv_reflection_fragment>
#include <fog_pars_fragment>

// #include <bsdfs>
// COMPAT: pre-r151 doesn't have BRDF_Lambert in <common>
#if THREE_VRM_THREE_REVISION < 151
  vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
    return RECIPROCAL_PI * diffuseColor;
  }
#endif

#include <lights_pars_begin>

#include <normal_pars_fragment>

// #include <lights_phong_pars_fragment>
varying vec3 vViewPosition;

struct MToonMaterial {
  vec3 diffuseColor;
  vec3 shadeColor;
  float shadingShift;
};

float linearstep( float a, float b, float t ) {
  return clamp( ( t - a ) / ( b - a ), 0.0, 1.0 );
}

/**
 * Convert NdotL into toon shading factor using shadingShift and shadingToony
 */
float getShading(
  const in float dotNL,
  const in float shadow,
  const in float shadingShift
) {
  float shading = dotNL;
  shading = shading + shadingShift;
  shading = linearstep( -1.0 + shadingToonyFactor, 1.0 - shadingToonyFactor, shading );
  shading *= shadow;
  return shading;
}

/**
 * Mix diffuseColor and shadeColor using shading factor and light color
 */
vec3 getDiffuse(
  const in MToonMaterial material,
  const in float shading,
  in vec3 lightColor
) {
  #ifdef DEBUG_LITSHADERATE
    return vec3( BRDF_Lambert( shading * lightColor ) );
  #endif

  vec3 col = lightColor * BRDF_Lambert( mix( material.shadeColor, material.diffuseColor, shading ) );

  // The "comment out if you want to PBR absolutely" line
  #ifdef V0_COMPAT_SHADE
    col = min( col, material.diffuseColor );
  #endif

  return col;
}

// COMPAT: pre-r156 uses a struct GeometricContext
#if THREE_VRM_THREE_REVISION >= 157
  void RE_Direct_MToon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometryNormal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#else
  void RE_Direct_MToon( const in IncidentLight directLight, const in GeometricContext geometry, const in MToonMaterial material, const in float shadow, inout ReflectedLight reflectedLight ) {
    float dotNL = clamp( dot( geometry.normal, directLight.direction ), -1.0, 1.0 );
    vec3 irradiance = directLight.color;

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;

    irradiance *= dotNL;

    float shading = getShading( dotNL, shadow, material.shadingShift );

    // toon shaded diffuse
    reflectedLight.directDiffuse += getDiffuse( material, shading, directLight.color );
  }

  void RE_IndirectDiffuse_MToon( const in vec3 irradiance, const in GeometricContext geometry, const in MToonMaterial material, inout ReflectedLight reflectedLight ) {
    // indirect diffuse will use diffuseColor, no shadeColor involved
    reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );

    // directSpecular will be used for rim lighting, not an actual specular
    reflectedLight.directSpecular += irradiance;
  }
#endif

#define RE_Direct RE_Direct_MToon
#define RE_IndirectDiffuse RE_IndirectDiffuse_MToon
#define Material_LightProbeLOD( material ) (0)

#include <shadowmap_pars_fragment>
// #include <bumpmap_pars_fragment>

// #include <normalmap_pars_fragment>
#ifdef USE_NORMALMAP

  uniform sampler2D normalMap;
  uniform mat3 normalMapUvTransform;
  uniform vec2 normalScale;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
#if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

  uniform mat3 normalMatrix;

#endif

// COMPAT: pre-r151
// USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( TANGENTSPACE_NORMALMAP ) )

  // Per-Pixel Tangent Space Normal Mapping
  // http://hacksoflife.blogspot.ch/2009/11/per-pixel-tangent-space-normal-mapping.html

  // three-vrm specific change: it requires \`uv\` as an input in order to support uv scrolls

  // Temporary compat against shader change @ Three.js r126, r151
  #if THREE_VRM_THREE_REVISION >= 151

    mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {

      vec3 q0 = dFdx( eye_pos.xyz );
      vec3 q1 = dFdy( eye_pos.xyz );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = surf_norm;

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );

      return mat3( T * scale, B * scale, N );

    }

  #else

    vec3 perturbNormal2Arb( vec2 uv, vec3 eye_pos, vec3 surf_norm, vec3 mapN, float faceDirection ) {

      vec3 q0 = vec3( dFdx( eye_pos.x ), dFdx( eye_pos.y ), dFdx( eye_pos.z ) );
      vec3 q1 = vec3( dFdy( eye_pos.x ), dFdy( eye_pos.y ), dFdy( eye_pos.z ) );
      vec2 st0 = dFdx( uv.st );
      vec2 st1 = dFdy( uv.st );

      vec3 N = normalize( surf_norm );

      vec3 q1perp = cross( q1, N );
      vec3 q0perp = cross( N, q0 );

      vec3 T = q1perp * st0.x + q0perp * st1.x;
      vec3 B = q1perp * st0.y + q0perp * st1.y;

      // three-vrm specific change: Workaround for the issue that happens when delta of uv = 0.0
      // TODO: Is this still required? Or shall I make a PR about it?
      if ( length( T ) == 0.0 || length( B ) == 0.0 ) {
        return surf_norm;
      }

      float det = max( dot( T, T ), dot( B, B ) );
      float scale = ( det == 0.0 ) ? 0.0 : faceDirection * inversesqrt( det );

      return normalize( T * ( mapN.x * scale ) + B * ( mapN.y * scale ) + N * mapN.z );

    }

  #endif

#endif

// #include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

// == post correction ==========================================================
void postCorrection() {
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
  #include <premultiplied_alpha_fragment>
  #include <dithering_fragment>
}

// == main procedure ===========================================================
void main() {
  #include <clipping_planes_fragment>

  vec2 uv = vec2(0.5, 0.5);

  #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
    uv = vUv;

    float uvAnimMask = 1.0;
    #ifdef USE_UVANIMATIONMASKTEXTURE
      vec2 uvAnimationMaskTextureUv = ( uvAnimationMaskTextureUvTransform * vec3( uv, 1 ) ).xy;
      uvAnimMask = texture2D( uvAnimationMaskTexture, uvAnimationMaskTextureUv ).b;
    #endif

    float uvRotCos = cos( uvAnimationRotationPhase * uvAnimMask );
    float uvRotSin = sin( uvAnimationRotationPhase * uvAnimMask );
    uv = mat2( uvRotCos, -uvRotSin, uvRotSin, uvRotCos ) * ( uv - 0.5 ) + 0.5;
    uv = uv + vec2( uvAnimationScrollXOffset, uvAnimationScrollYOffset ) * uvAnimMask;
  #endif

  #ifdef DEBUG_UV
    gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
    #if ( defined( MTOON_USE_UV ) && !defined( MTOON_UVS_VERTEX_ONLY ) )
      gl_FragColor = vec4( uv, 0.0, 1.0 );
    #endif
    return;
  #endif

  vec4 diffuseColor = vec4( litFactor, opacity );
  ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
  vec3 totalEmissiveRadiance = emissive * emissiveIntensity;

  #include <logdepthbuf_fragment>

  // #include <map_fragment>
  #ifdef USE_MAP
    vec2 mapUv = ( mapUvTransform * vec3( uv, 1 ) ).xy;
    vec4 sampledDiffuseColor = texture2D( map, mapUv );
    #ifdef DECODE_VIDEO_TEXTURE
      sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
    #endif
    diffuseColor *= sampledDiffuseColor;
  #endif

  // #include <color_fragment>
  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    diffuseColor.rgb *= vColor;
  #endif

  // #include <alphamap_fragment>

  #include <alphatest_fragment>

  // #include <specularmap_fragment>

  // #include <normal_fragment_begin>
  float faceDirection = gl_FrontFacing ? 1.0 : -1.0;

  #ifdef FLAT_SHADED

    vec3 fdx = dFdx( vViewPosition );
    vec3 fdy = dFdy( vViewPosition );
    vec3 normal = normalize( cross( fdx, fdy ) );

  #else

    vec3 normal = normalize( vNormal );

    #ifdef DOUBLE_SIDED

      normal *= faceDirection;

    #endif

  #endif

  #ifdef USE_NORMALMAP

    vec2 normalMapUv = ( normalMapUvTransform * vec3( uv, 1 ) ).xy;

  #endif

  #ifdef USE_NORMALMAP_TANGENTSPACE

    #ifdef USE_TANGENT

      mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn = getTangentFrame( - vViewPosition, normal, normalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn[0] *= faceDirection;
      tbn[1] *= faceDirection;

    #endif

  #endif

  #ifdef USE_CLEARCOAT_NORMALMAP

    #ifdef USE_TANGENT

      mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );

    #else

      mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );

    #endif

    #if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )

      tbn2[0] *= faceDirection;
      tbn2[1] *= faceDirection;

    #endif

  #endif

  // non perturbed normal for clearcoat among others

  vec3 nonPerturbedNormal = normal;

  #ifdef OUTLINE
    normal *= -1.0;
  #endif

  // #include <normal_fragment_maps>

  // COMPAT: pre-r151
  // USE_NORMALMAP_OBJECTSPACE used to be OBJECTSPACE_NORMALMAP in pre-r151
  #if defined( USE_NORMALMAP_OBJECTSPACE ) || defined( OBJECTSPACE_NORMALMAP )

    normal = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0; // overrides both flatShading and attribute normals

    #ifdef FLIP_SIDED

      normal = - normal;

    #endif

    #ifdef DOUBLE_SIDED

      normal = normal * faceDirection;

    #endif

    normal = normalize( normalMatrix * normal );

  // COMPAT: pre-r151
  // USE_NORMALMAP_TANGENTSPACE used to be TANGENTSPACE_NORMALMAP in pre-r151
  #elif defined( USE_NORMALMAP_TANGENTSPACE ) || defined( TANGENTSPACE_NORMALMAP )

    vec3 mapN = texture2D( normalMap, normalMapUv ).xyz * 2.0 - 1.0;
    mapN.xy *= normalScale;

    // COMPAT: pre-r151
    #if THREE_VRM_THREE_REVISION >= 151 || defined( USE_TANGENT )

      normal = normalize( tbn * mapN );

    #else

      normal = perturbNormal2Arb( uv, -vViewPosition, normal, mapN, faceDirection );

    #endif

  #endif

  // #include <emissivemap_fragment>
  #ifdef USE_EMISSIVEMAP
    vec2 emissiveMapUv = ( emissiveMapUvTransform * vec3( uv, 1 ) ).xy;
    totalEmissiveRadiance *= texture2D( emissiveMap, emissiveMapUv ).rgb;
  #endif

  #ifdef DEBUG_NORMAL
    gl_FragColor = vec4( 0.5 + 0.5 * normal, 1.0 );
    return;
  #endif

  // -- MToon: lighting --------------------------------------------------------
  // accumulation
  // #include <lights_phong_fragment>
  MToonMaterial material;

  material.diffuseColor = diffuseColor.rgb;

  material.shadeColor = shadeColorFactor;
  #ifdef USE_SHADEMULTIPLYTEXTURE
    vec2 shadeMultiplyTextureUv = ( shadeMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadeColor *= texture2D( shadeMultiplyTexture, shadeMultiplyTextureUv ).rgb;
  #endif

  #if ( defined( USE_COLOR ) && !defined( IGNORE_VERTEX_COLOR ) )
    material.shadeColor.rgb *= vColor;
  #endif

  material.shadingShift = shadingShiftFactor;
  #ifdef USE_SHADINGSHIFTTEXTURE
    vec2 shadingShiftTextureUv = ( shadingShiftTextureUvTransform * vec3( uv, 1 ) ).xy;
    material.shadingShift += texture2D( shadingShiftTexture, shadingShiftTextureUv ).r * shadingShiftTextureScale;
  #endif

  // #include <lights_fragment_begin>

  // MToon Specific changes:
  // Since we want to take shadows into account of shading instead of irradiance,
  // we had to modify the codes that multiplies the results of shadowmap into color of direct lights.

  // COMPAT: pre-r156 uses a struct GeometricContext
  #if THREE_VRM_THREE_REVISION >= 157
    vec3 geometryPosition = - vViewPosition;
    vec3 geometryNormal = normal;
    vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    vec3 geometryClearcoatNormal;

    #ifdef USE_CLEARCOAT

      geometryClearcoatNormal = clearcoatNormal;

    #endif
  #else
    GeometricContext geometry;

    geometry.position = - vViewPosition;
    geometry.normal = normal;
    geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

    #ifdef USE_CLEARCOAT

      geometry.clearcoatNormal = clearcoatNormal;

    #endif
  #endif

  IncidentLight directLight;

  // since these variables will be used in unrolled loop, we have to define in prior
  float shadow;

  #if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

    PointLight pointLight;
    #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
    PointLightShadow pointLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

      pointLight = pointLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getPointLightInfo( pointLight, geometryPosition, directLight );
      #else
        getPointLightInfo( pointLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
      pointLightShadow = pointLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

    SpotLight spotLight;
    // COMPAT: pre-r144 uses NUM_SPOT_LIGHT_SHADOWS, r144+ uses NUM_SPOT_LIGHT_COORDS
    #if THREE_VRM_THREE_REVISION >= 144
      #if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_COORDS > 0
      SpotLightShadow spotLightShadow;
      #endif
    #elif defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
    SpotLightShadow spotLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

      spotLight = spotLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getSpotLightInfo( spotLight, geometryPosition, directLight );
      #else
        getSpotLightInfo( spotLight, geometry, directLight );
      #endif

      shadow = 1.0;
      // COMPAT: pre-r144 uses NUM_SPOT_LIGHT_SHADOWS and vSpotShadowCoord, r144+ uses NUM_SPOT_LIGHT_COORDS and vSpotLightCoord
      // COMPAT: pre-r166 does not have shadowIntensity, r166+ has shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_COORDS )
        spotLightShadow = spotLightShadows[ i ];
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
        #endif
      #elif THREE_VRM_THREE_REVISION >= 144
        #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_COORDS )
        spotLightShadow = spotLightShadows[ i ];
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
        #endif
      #elif defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
      spotLightShadow = spotLightShadows[ i ];
      shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotShadowCoord[ i ] ) : 1.0;
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )

    DirectionalLight directionalLight;
    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow directionalLightShadow;
    #endif

    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

      directionalLight = directionalLights[ i ];

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        getDirectionalLightInfo( directionalLight, directLight );
      #else
        getDirectionalLightInfo( directionalLight, geometry, directLight );
      #endif

      shadow = 1.0;
      #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
      directionalLightShadow = directionalLightShadows[ i ];
      // COMPAT: pre-r166
      // r166 introduced shadowIntensity
      #if THREE_VRM_THREE_REVISION >= 166
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #else
        shadow = all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
      #endif
      #endif

      // COMPAT: pre-r156 uses a struct GeometricContext
      #if THREE_VRM_THREE_REVISION >= 157
        RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, shadow, reflectedLight );
      #else
        RE_Direct( directLight, geometry, material, shadow, reflectedLight );
      #endif

    }
    #pragma unroll_loop_end

  #endif

  // #if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

  //   RectAreaLight rectAreaLight;

  //   #pragma unroll_loop_start
  //   for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

  //     rectAreaLight = rectAreaLights[ i ];
  //     RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );

  //   }
  //   #pragma unroll_loop_end

  // #endif

  #if defined( RE_IndirectDiffuse )

    vec3 iblIrradiance = vec3( 0.0 );

    vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

    // COMPAT: pre-r156 uses a struct GeometricContext
    // COMPAT: pre-r156 doesn't have a define USE_LIGHT_PROBES
    #if THREE_VRM_THREE_REVISION >= 157
      #if defined( USE_LIGHT_PROBES )
        irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
      #endif
    #else
      irradiance += getLightProbeIrradiance( lightProbe, geometry.normal );
    #endif

    #if ( NUM_HEMI_LIGHTS > 0 )

      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

        // COMPAT: pre-r156 uses a struct GeometricContext
        #if THREE_VRM_THREE_REVISION >= 157
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
        #else
          irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry.normal );
        #endif

      }
      #pragma unroll_loop_end

    #endif

  #endif

  // #if defined( RE_IndirectSpecular )

  //   vec3 radiance = vec3( 0.0 );
  //   vec3 clearcoatRadiance = vec3( 0.0 );

  // #endif

  #include <lights_fragment_maps>
  #include <lights_fragment_end>

  // modulation
  #include <aomap_fragment>

  vec3 col = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;

  #ifdef DEBUG_LITSHADERATE
    gl_FragColor = vec4( col, diffuseColor.a );
    postCorrection();
    return;
  #endif

  // -- MToon: rim lighting -----------------------------------------
  vec3 viewDir = normalize( vViewPosition );

  #ifndef PHYSICALLY_CORRECT_LIGHTS
    reflectedLight.directSpecular /= PI;
  #endif
  vec3 rimMix = mix( vec3( 1.0 ), reflectedLight.directSpecular, rimLightingMixFactor );

  vec3 rim = parametricRimColorFactor * pow( saturate( 1.0 - dot( viewDir, normal ) + parametricRimLiftFactor ), parametricRimFresnelPowerFactor );

  #ifdef USE_MATCAPTEXTURE
    {
      vec3 x = normalize( vec3( viewDir.z, 0.0, -viewDir.x ) );
      vec3 y = cross( viewDir, x ); // guaranteed to be normalized
      vec2 sphereUv = 0.5 + 0.5 * vec2( dot( x, normal ), -dot( y, normal ) );
      sphereUv = ( matcapTextureUvTransform * vec3( sphereUv, 1 ) ).xy;
      vec3 matcap = texture2D( matcapTexture, sphereUv ).rgb;
      rim += matcapFactor * matcap;
    }
  #endif

  #ifdef USE_RIMMULTIPLYTEXTURE
    vec2 rimMultiplyTextureUv = ( rimMultiplyTextureUvTransform * vec3( uv, 1 ) ).xy;
    rim *= texture2D( rimMultiplyTexture, rimMultiplyTextureUv ).rgb;
  #endif

  col += rimMix * rim;

  // -- MToon: Emission --------------------------------------------------------
  col += totalEmissiveRadiance;

  // #include <envmap_fragment>

  // -- Almost done! -----------------------------------------------------------
  #if defined( OUTLINE )
    col = outlineColorFactor.rgb * mix( vec3( 1.0 ), col, outlineLightingMixFactor );
  #endif

  #ifdef OPAQUE
    diffuseColor.a = 1.0;
  #endif

  gl_FragColor = vec4( col, diffuseColor.a );
  postCorrection();
}
`,Uy={None:"none",Normal:"normal",LitShadeRate:"litShadeRate",UV:"uv"},ff={None:"none",WorldCoordinates:"worldCoordinates",ScreenCoordinates:"screenCoordinates"},Oy={3e3:"",3001:"srgb"};function sd(r){return parseInt(Sn,10)>=152?r.colorSpace:Oy[r.encoding]}var Dy=class extends Yi{constructor(r={}){var e;super({vertexShader:Ny,fragmentShader:ky}),this.uvAnimationScrollXSpeedFactor=0,this.uvAnimationScrollYSpeedFactor=0,this.uvAnimationRotationSpeedFactor=0,this.fog=!0,this.normalMapType=Tp,this._ignoreVertexColor=!0,this._v0CompatShade=!1,this._debugMode=Uy.None,this._outlineWidthMode=ff.None,this._isOutline=!1,r.transparentWithZWrite&&(r.depthWrite=!0),delete r.transparentWithZWrite,r.fog=!0,r.lights=!0,r.clipping=!0,this.uniforms=Mu.merge([Te.common,Te.normalmap,Te.emissivemap,Te.fog,Te.lights,{litFactor:{value:new Ae(1,1,1)},mapUvTransform:{value:new Ge},colorAlpha:{value:1},normalMapUvTransform:{value:new Ge},shadeColorFactor:{value:new Ae(0,0,0)},shadeMultiplyTexture:{value:null},shadeMultiplyTextureUvTransform:{value:new Ge},shadingShiftFactor:{value:0},shadingShiftTexture:{value:null},shadingShiftTextureUvTransform:{value:new Ge},shadingShiftTextureScale:{value:1},shadingToonyFactor:{value:.9},giEqualizationFactor:{value:.9},matcapFactor:{value:new Ae(1,1,1)},matcapTexture:{value:null},matcapTextureUvTransform:{value:new Ge},parametricRimColorFactor:{value:new Ae(0,0,0)},rimMultiplyTexture:{value:null},rimMultiplyTextureUvTransform:{value:new Ge},rimLightingMixFactor:{value:1},parametricRimFresnelPowerFactor:{value:5},parametricRimLiftFactor:{value:0},emissive:{value:new Ae(0,0,0)},emissiveIntensity:{value:1},emissiveMapUvTransform:{value:new Ge},outlineWidthMultiplyTexture:{value:null},outlineWidthMultiplyTextureUvTransform:{value:new Ge},outlineWidthFactor:{value:0},outlineColorFactor:{value:new Ae(0,0,0)},outlineLightingMixFactor:{value:1},uvAnimationMaskTexture:{value:null},uvAnimationMaskTextureUvTransform:{value:new Ge},uvAnimationScrollXOffset:{value:0},uvAnimationScrollYOffset:{value:0},uvAnimationRotationPhase:{value:0}},(e=r.uniforms)!=null?e:{}]),this.setValues(r),this._uploadUniformsWorkaround(),this.customProgramCacheKey=()=>[...Object.entries(this._generateDefines()).map(([t,i])=>`${t}:${i}`),this.matcapTexture?`matcapTextureColorSpace:${sd(this.matcapTexture)}`:"",this.shadeMultiplyTexture?`shadeMultiplyTextureColorSpace:${sd(this.shadeMultiplyTexture)}`:"",this.rimMultiplyTexture?`rimMultiplyTextureColorSpace:${sd(this.rimMultiplyTexture)}`:""].join(","),this.onBeforeCompile=t=>{let i=parseInt(Sn,10),n=Object.entries(pf(pf({},this._generateDefines()),this.defines)).filter(([s,a])=>!!a).map(([s,a])=>`#define ${s} ${a}`).join(`
`)+`
`;t.vertexShader=n+t.vertexShader,t.fragmentShader=n+t.fragmentShader,i<154&&(t.fragmentShader=t.fragmentShader.replace("#include <colorspace_fragment>","#include <encodings_fragment>"))}}get color(){return this.uniforms.litFactor.value}set color(r){this.uniforms.litFactor.value=r}get map(){return this.uniforms.map.value}set map(r){this.uniforms.map.value=r}get normalMap(){return this.uniforms.normalMap.value}set normalMap(r){this.uniforms.normalMap.value=r}get normalScale(){return this.uniforms.normalScale.value}set normalScale(r){this.uniforms.normalScale.value=r}get emissive(){return this.uniforms.emissive.value}set emissive(r){this.uniforms.emissive.value=r}get emissiveIntensity(){return this.uniforms.emissiveIntensity.value}set emissiveIntensity(r){this.uniforms.emissiveIntensity.value=r}get emissiveMap(){return this.uniforms.emissiveMap.value}set emissiveMap(r){this.uniforms.emissiveMap.value=r}get shadeColorFactor(){return this.uniforms.shadeColorFactor.value}set shadeColorFactor(r){this.uniforms.shadeColorFactor.value=r}get shadeMultiplyTexture(){return this.uniforms.shadeMultiplyTexture.value}set shadeMultiplyTexture(r){this.uniforms.shadeMultiplyTexture.value=r}get shadingShiftFactor(){return this.uniforms.shadingShiftFactor.value}set shadingShiftFactor(r){this.uniforms.shadingShiftFactor.value=r}get shadingShiftTexture(){return this.uniforms.shadingShiftTexture.value}set shadingShiftTexture(r){this.uniforms.shadingShiftTexture.value=r}get shadingShiftTextureScale(){return this.uniforms.shadingShiftTextureScale.value}set shadingShiftTextureScale(r){this.uniforms.shadingShiftTextureScale.value=r}get shadingToonyFactor(){return this.uniforms.shadingToonyFactor.value}set shadingToonyFactor(r){this.uniforms.shadingToonyFactor.value=r}get giEqualizationFactor(){return this.uniforms.giEqualizationFactor.value}set giEqualizationFactor(r){this.uniforms.giEqualizationFactor.value=r}get matcapFactor(){return this.uniforms.matcapFactor.value}set matcapFactor(r){this.uniforms.matcapFactor.value=r}get matcapTexture(){return this.uniforms.matcapTexture.value}set matcapTexture(r){this.uniforms.matcapTexture.value=r}get parametricRimColorFactor(){return this.uniforms.parametricRimColorFactor.value}set parametricRimColorFactor(r){this.uniforms.parametricRimColorFactor.value=r}get rimMultiplyTexture(){return this.uniforms.rimMultiplyTexture.value}set rimMultiplyTexture(r){this.uniforms.rimMultiplyTexture.value=r}get rimLightingMixFactor(){return this.uniforms.rimLightingMixFactor.value}set rimLightingMixFactor(r){this.uniforms.rimLightingMixFactor.value=r}get parametricRimFresnelPowerFactor(){return this.uniforms.parametricRimFresnelPowerFactor.value}set parametricRimFresnelPowerFactor(r){this.uniforms.parametricRimFresnelPowerFactor.value=r}get parametricRimLiftFactor(){return this.uniforms.parametricRimLiftFactor.value}set parametricRimLiftFactor(r){this.uniforms.parametricRimLiftFactor.value=r}get outlineWidthMultiplyTexture(){return this.uniforms.outlineWidthMultiplyTexture.value}set outlineWidthMultiplyTexture(r){this.uniforms.outlineWidthMultiplyTexture.value=r}get outlineWidthFactor(){return this.uniforms.outlineWidthFactor.value}set outlineWidthFactor(r){this.uniforms.outlineWidthFactor.value=r}get outlineColorFactor(){return this.uniforms.outlineColorFactor.value}set outlineColorFactor(r){this.uniforms.outlineColorFactor.value=r}get outlineLightingMixFactor(){return this.uniforms.outlineLightingMixFactor.value}set outlineLightingMixFactor(r){this.uniforms.outlineLightingMixFactor.value=r}get uvAnimationMaskTexture(){return this.uniforms.uvAnimationMaskTexture.value}set uvAnimationMaskTexture(r){this.uniforms.uvAnimationMaskTexture.value=r}get uvAnimationScrollXOffset(){return this.uniforms.uvAnimationScrollXOffset.value}set uvAnimationScrollXOffset(r){this.uniforms.uvAnimationScrollXOffset.value=r}get uvAnimationScrollYOffset(){return this.uniforms.uvAnimationScrollYOffset.value}set uvAnimationScrollYOffset(r){this.uniforms.uvAnimationScrollYOffset.value=r}get uvAnimationRotationPhase(){return this.uniforms.uvAnimationRotationPhase.value}set uvAnimationRotationPhase(r){this.uniforms.uvAnimationRotationPhase.value=r}get ignoreVertexColor(){return this._ignoreVertexColor}set ignoreVertexColor(r){this._ignoreVertexColor=r,this.needsUpdate=!0}get v0CompatShade(){return this._v0CompatShade}set v0CompatShade(r){this._v0CompatShade=r,this.needsUpdate=!0}get debugMode(){return this._debugMode}set debugMode(r){this._debugMode=r,this.needsUpdate=!0}get outlineWidthMode(){return this._outlineWidthMode}set outlineWidthMode(r){this._outlineWidthMode=r,this.needsUpdate=!0}get isOutline(){return this._isOutline}set isOutline(r){this._isOutline=r,this.needsUpdate=!0}get isMToonMaterial(){return!0}update(r){this._uploadUniformsWorkaround(),this._updateUVAnimation(r)}copy(r){return super.copy(r),this.map=r.map,this.normalMap=r.normalMap,this.emissiveMap=r.emissiveMap,this.shadeMultiplyTexture=r.shadeMultiplyTexture,this.shadingShiftTexture=r.shadingShiftTexture,this.matcapTexture=r.matcapTexture,this.rimMultiplyTexture=r.rimMultiplyTexture,this.outlineWidthMultiplyTexture=r.outlineWidthMultiplyTexture,this.uvAnimationMaskTexture=r.uvAnimationMaskTexture,this.normalMapType=r.normalMapType,this.uvAnimationScrollXSpeedFactor=r.uvAnimationScrollXSpeedFactor,this.uvAnimationScrollYSpeedFactor=r.uvAnimationScrollYSpeedFactor,this.uvAnimationRotationSpeedFactor=r.uvAnimationRotationSpeedFactor,this.ignoreVertexColor=r.ignoreVertexColor,this.v0CompatShade=r.v0CompatShade,this.debugMode=r.debugMode,this.outlineWidthMode=r.outlineWidthMode,this.isOutline=r.isOutline,this.needsUpdate=!0,this}_updateUVAnimation(r){this.uniforms.uvAnimationScrollXOffset.value+=r*this.uvAnimationScrollXSpeedFactor,this.uniforms.uvAnimationScrollYOffset.value+=r*this.uvAnimationScrollYSpeedFactor,this.uniforms.uvAnimationRotationPhase.value+=r*this.uvAnimationRotationSpeedFactor,this.uniforms.alphaTest.value=this.alphaTest,this.uniformsNeedUpdate=!0}_uploadUniformsWorkaround(){this.uniforms.opacity.value=this.opacity,this._updateTextureMatrix(this.uniforms.map,this.uniforms.mapUvTransform),this._updateTextureMatrix(this.uniforms.normalMap,this.uniforms.normalMapUvTransform),this._updateTextureMatrix(this.uniforms.emissiveMap,this.uniforms.emissiveMapUvTransform),this._updateTextureMatrix(this.uniforms.shadeMultiplyTexture,this.uniforms.shadeMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.shadingShiftTexture,this.uniforms.shadingShiftTextureUvTransform),this._updateTextureMatrix(this.uniforms.matcapTexture,this.uniforms.matcapTextureUvTransform),this._updateTextureMatrix(this.uniforms.rimMultiplyTexture,this.uniforms.rimMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.outlineWidthMultiplyTexture,this.uniforms.outlineWidthMultiplyTextureUvTransform),this._updateTextureMatrix(this.uniforms.uvAnimationMaskTexture,this.uniforms.uvAnimationMaskTextureUvTransform),this.uniformsNeedUpdate=!0}_generateDefines(){let r=parseInt(Sn,10),e=this.outlineWidthMultiplyTexture!==null,t=this.map!==null||this.normalMap!==null||this.emissiveMap!==null||this.shadeMultiplyTexture!==null||this.shadingShiftTexture!==null||this.rimMultiplyTexture!==null||this.uvAnimationMaskTexture!==null;return{THREE_VRM_THREE_REVISION:r,OUTLINE:this._isOutline,MTOON_USE_UV:e||t,MTOON_UVS_VERTEX_ONLY:e&&!t,V0_COMPAT_SHADE:this._v0CompatShade,USE_SHADEMULTIPLYTEXTURE:this.shadeMultiplyTexture!==null,USE_SHADINGSHIFTTEXTURE:this.shadingShiftTexture!==null,USE_MATCAPTEXTURE:this.matcapTexture!==null,USE_RIMMULTIPLYTEXTURE:this.rimMultiplyTexture!==null,USE_OUTLINEWIDTHMULTIPLYTEXTURE:this._isOutline&&this.outlineWidthMultiplyTexture!==null,USE_UVANIMATIONMASKTEXTURE:this.uvAnimationMaskTexture!==null,IGNORE_VERTEX_COLOR:this._ignoreVertexColor===!0,DEBUG_NORMAL:this._debugMode==="normal",DEBUG_LITSHADERATE:this._debugMode==="litShadeRate",DEBUG_UV:this._debugMode==="uv",OUTLINE_WIDTH_SCREEN:this._isOutline&&this._outlineWidthMode===ff.ScreenCoordinates}}_updateTextureMatrix(r,e){r.value&&(r.value.matrixAutoUpdate&&r.value.updateMatrix(),e.value.copy(r.value.matrix))}},Fy=new Set(["1.0","1.0-beta"]),Vf=class Ul{get name(){return Ul.EXTENSION_NAME}constructor(e,t={}){var i,n,s,a;this.parser=e,this.materialType=(i=t.materialType)!=null?i:Dy,this.renderOrderOffset=(n=t.renderOrderOffset)!=null?n:0,this.v0CompatShade=(s=t.v0CompatShade)!=null?s:!1,this.debugMode=(a=t.debugMode)!=null?a:"none",this._mToonMaterialSet=new Set}beforeRoot(){return Kr(this,null,function*(){this._removeUnlitExtensionIfMToonExists()})}afterRoot(e){return Kr(this,null,function*(){e.userData.vrmMToonMaterials=Array.from(this._mToonMaterialSet)})}getMaterialType(e){return this._getMToonExtension(e)?this.materialType:null}extendMaterialParams(e,t){let i=this._getMToonExtension(e);return i?this._extendMaterialParams(i,t):null}loadMesh(e){return Kr(this,null,function*(){var t;let i=this.parser,n=(t=i.json.meshes)==null?void 0:t[e];if(n==null)throw new Error(`MToonMaterialLoaderPlugin: Attempt to use meshes[${e}] of glTF but the mesh doesn't exist`);let s=n.primitives,a=yield i.loadMesh(e);if(s.length===1){let o=a,l=s[0].material;l!=null&&this._setupPrimitive(o,l)}else{let o=a;for(let l=0;l<s.length;l++){let c=o.children[l],h=s[l].material;h!=null&&this._setupPrimitive(c,h)}}return a})}_removeUnlitExtensionIfMToonExists(){let e=this.parser.json.materials;e?.map((t,i)=>{var n;this._getMToonExtension(i)&&(n=t.extensions)!=null&&n.KHR_materials_unlit&&delete t.extensions.KHR_materials_unlit})}_getMToonExtension(e){var t,i;let n=(t=this.parser.json.materials)==null?void 0:t[e];if(n==null){console.warn(`MToonMaterialLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let s=(i=n.extensions)==null?void 0:i[Ul.EXTENSION_NAME];if(s==null)return;let a=s.specVersion;if(!Fy.has(a)){console.warn(`MToonMaterialLoaderPlugin: Unknown ${Ul.EXTENSION_NAME} specVersion "${a}"`);return}return s}_extendMaterialParams(e,t){return Kr(this,null,function*(){var i;delete t.metalness,delete t.roughness;let n=new Iy(this.parser,t);n.assignPrimitive("transparentWithZWrite",e.transparentWithZWrite),n.assignColor("shadeColorFactor",e.shadeColorFactor),n.assignTexture("shadeMultiplyTexture",e.shadeMultiplyTexture,!0),n.assignPrimitive("shadingShiftFactor",e.shadingShiftFactor),n.assignTexture("shadingShiftTexture",e.shadingShiftTexture,!0),n.assignPrimitive("shadingShiftTextureScale",(i=e.shadingShiftTexture)==null?void 0:i.scale),n.assignPrimitive("shadingToonyFactor",e.shadingToonyFactor),n.assignPrimitive("giEqualizationFactor",e.giEqualizationFactor),n.assignColor("matcapFactor",e.matcapFactor),n.assignTexture("matcapTexture",e.matcapTexture,!0),n.assignColor("parametricRimColorFactor",e.parametricRimColorFactor),n.assignTexture("rimMultiplyTexture",e.rimMultiplyTexture,!0),n.assignPrimitive("rimLightingMixFactor",e.rimLightingMixFactor),n.assignPrimitive("parametricRimFresnelPowerFactor",e.parametricRimFresnelPowerFactor),n.assignPrimitive("parametricRimLiftFactor",e.parametricRimLiftFactor),n.assignPrimitive("outlineWidthMode",e.outlineWidthMode),n.assignPrimitive("outlineWidthFactor",e.outlineWidthFactor),n.assignTexture("outlineWidthMultiplyTexture",e.outlineWidthMultiplyTexture,!1),n.assignColor("outlineColorFactor",e.outlineColorFactor),n.assignPrimitive("outlineLightingMixFactor",e.outlineLightingMixFactor),n.assignTexture("uvAnimationMaskTexture",e.uvAnimationMaskTexture,!1),n.assignPrimitive("uvAnimationScrollXSpeedFactor",e.uvAnimationScrollXSpeedFactor),n.assignPrimitive("uvAnimationScrollYSpeedFactor",e.uvAnimationScrollYSpeedFactor),n.assignPrimitive("uvAnimationRotationSpeedFactor",e.uvAnimationRotationSpeedFactor),n.assignPrimitive("v0CompatShade",this.v0CompatShade),n.assignPrimitive("debugMode",this.debugMode),yield n.pending})}_setupPrimitive(e,t){let i=this._getMToonExtension(t);if(i){let n=this._parseRenderOrder(i);e.renderOrder=n+this.renderOrderOffset,this._generateOutline(e),this._addToMaterialSet(e);return}}_shouldGenerateOutline(e){return typeof e.outlineWidthMode=="string"&&e.outlineWidthMode!=="none"&&typeof e.outlineWidthFactor=="number"&&e.outlineWidthFactor>0}_generateOutline(e){let t=e.material;if(!(t instanceof wi)||!this._shouldGenerateOutline(t))return;e.material=[t];let i=t.clone();i.name+=" (Outline)",i.isOutline=!0,i.side=uu,e.material.push(i);let n=e.geometry,s=n.index?n.index.count:n.attributes.position.count/3;n.addGroup(0,s,0),n.addGroup(0,s,1)}_addToMaterialSet(e){let t=e.material,i=new Set;Array.isArray(t)?t.forEach(n=>i.add(n)):i.add(t);for(let n of i)this._mToonMaterialSet.add(n)}_parseRenderOrder(e){var t;return(e.transparentWithZWrite?0:19)+((t=e.renderQueueOffsetNumber)!=null?t:0)}};Vf.EXTENSION_NAME="VRMC_materials_mtoon";var By=Vf,Vy=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),zf=class _d{get name(){return _d.EXTENSION_NAME}constructor(e){this.parser=e}extendMaterialParams(e,t){return Vy(this,null,function*(){let i=this._getHDREmissiveMultiplierExtension(e);if(i==null)return;console.warn("VRMMaterialsHDREmissiveMultiplierLoaderPlugin: `VRMC_materials_hdr_emissiveMultiplier` is archived. Use `KHR_materials_emissive_strength` instead.");let n=i.emissiveMultiplier;t.emissiveIntensity=n})}_getHDREmissiveMultiplierExtension(e){var t,i;let n=(t=this.parser.json.materials)==null?void 0:t[e];if(n==null){console.warn(`VRMMaterialsHDREmissiveMultiplierLoaderPlugin: Attempt to use materials[${e}] of glTF but the material doesn't exist`);return}let s=(i=n.extensions)==null?void 0:i[_d.EXTENSION_NAME];if(s!=null)return s}};zf.EXTENSION_NAME="VRMC_materials_hdr_emissiveMultiplier";var zy=zf,Hy=Object.defineProperty,Gy=Object.defineProperties,Wy=Object.getOwnPropertyDescriptors,gf=Object.getOwnPropertySymbols,jy=Object.prototype.hasOwnProperty,Xy=Object.prototype.propertyIsEnumerable,_f=(r,e,t)=>e in r?Hy(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t,An=(r,e)=>{for(var t in e||(e={}))jy.call(e,t)&&_f(r,t,e[t]);if(gf)for(var t of gf(e))Xy.call(e,t)&&_f(r,t,e[t]);return r},vf=(r,e)=>Gy(r,Wy(e)),qy=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())});function Ds(r){return Math.pow(r,2.2)}var Yy=class{get name(){return"VRMMaterialsV0CompatPlugin"}constructor(r){var e;this.parser=r,this._renderQueueMapTransparent=new Map,this._renderQueueMapTransparentZWrite=new Map;let t=this.parser.json;t.extensionsUsed=(e=t.extensionsUsed)!=null?e:[],t.extensionsUsed.indexOf("KHR_texture_transform")===-1&&t.extensionsUsed.push("KHR_texture_transform")}beforeRoot(){return qy(this,null,function*(){var r;let e=this.parser.json,t=(r=e.extensions)==null?void 0:r.VRM,i=t?.materialProperties;i&&(this._populateRenderQueueMap(i),i.forEach((n,s)=>{var a,o;let l=(a=e.materials)==null?void 0:a[s];if(l==null){console.warn(`VRMMaterialsV0CompatPlugin: Attempt to use materials[${s}] of glTF but the material doesn't exist`);return}if(n.shader==="VRM/MToon"){let c=this._parseV0MToonProperties(n,l);e.materials[s]=c}else if((o=n.shader)!=null&&o.startsWith("VRM/Unlit")){let c=this._parseV0UnlitProperties(n,l);e.materials[s]=c}else n.shader==="VRM_USE_GLTFSHADER"||console.warn(`VRMMaterialsV0CompatPlugin: Unknown shader: ${n.shader}`)}))})}_parseV0MToonProperties(r,e){var t,i,n,s,a,o,l,c,h,u,d,m,f,v,g,y,x,b,S,P,C,O,F,E,R,j,Y,K,ee,ne,oe,fe,me,Se,Be,re,_e,Ie,Ne,Ee,U,N,W,G,B,H,L,z,q,de,X,ce,he,ue,we;let Ce=(i=(t=r.keywordMap)==null?void 0:t._ALPHABLEND_ON)!=null?i:!1,De=((n=r.floatProperties)==null?void 0:n._ZWrite)===1&&Ce,qe=this._v0ParseRenderQueue(r),st=(a=(s=r.keywordMap)==null?void 0:s._ALPHATEST_ON)!=null?a:!1,it=Ce?"BLEND":st?"MASK":"OPAQUE",Fe=st?(l=(o=r.floatProperties)==null?void 0:o._Cutoff)!=null?l:.5:void 0,nt=((h=(c=r.floatProperties)==null?void 0:c._CullMode)!=null?h:2)===0,$e=this._portTextureTransform(r),wt=((d=(u=r.vectorProperties)==null?void 0:u._Color)!=null?d:[1,1,1,1]).map((Ue,ye)=>ye===3?Ue:Ds(Ue)),ve=(m=r.textureProperties)==null?void 0:m._MainTex,tt=ve!=null?{index:ve,extensions:An({},$e)}:void 0,gt=(v=(f=r.floatProperties)==null?void 0:f._BumpScale)!=null?v:1,Li=(g=r.textureProperties)==null?void 0:g._BumpMap,sn=Li!=null?{index:Li,scale:gt,extensions:An({},$e)}:void 0,mi=((x=(y=r.vectorProperties)==null?void 0:y._EmissionColor)!=null?x:[0,0,0,1]).map(Ds),pi=(b=r.textureProperties)==null?void 0:b._EmissionMap,an=pi!=null?{index:pi,extensions:An({},$e)}:void 0,Z=((P=(S=r.vectorProperties)==null?void 0:S._ShadeColor)!=null?P:[.97,.81,.86,1]).map(Ds),Ii=(C=r.textureProperties)==null?void 0:C._ShadeTexture,Pn=Ii!=null?{index:Ii,extensions:An({},$e)}:void 0,Ot=(F=(O=r.floatProperties)==null?void 0:O._ShadeShift)!=null?F:0,_t=(R=(E=r.floatProperties)==null?void 0:E._ShadeToony)!=null?R:.9;_t=We.lerp(_t,1,.5+.5*Ot),Ot=-Ot-(1-_t);let Ve=(Y=(j=r.floatProperties)==null?void 0:j._IndirectLightIntensity)!=null?Y:.1,Ln=Ve?1-Ve:void 0,Ni=(K=r.textureProperties)==null?void 0:K._SphereAdd,Sr=Ni!=null?[1,1,1]:void 0,Zt=Ni!=null?{index:Ni}:void 0,ae=(ne=(ee=r.floatProperties)==null?void 0:ee._RimLightingMix)!=null?ne:0,fi=(oe=r.textureProperties)==null?void 0:oe._RimTexture,Bt=fi!=null?{index:fi,extensions:An({},$e)}:void 0,hi=((me=(fe=r.vectorProperties)==null?void 0:fe._RimColor)!=null?me:[0,0,0,1]).map(Ds),wr=(Be=(Se=r.floatProperties)==null?void 0:Se._RimFresnelPower)!=null?Be:1,Yt=(_e=(re=r.floatProperties)==null?void 0:re._RimLift)!=null?_e:0,ui=["none","worldCoordinates","screenCoordinates"][(Ne=(Ie=r.floatProperties)==null?void 0:Ie._OutlineWidthMode)!=null?Ne:0],In=(U=(Ee=r.floatProperties)==null?void 0:Ee._OutlineWidth)!=null?U:0;In=.01*In;let Wt=(N=r.textureProperties)==null?void 0:N._OutlineWidthTexture,Vi=Wt!=null?{index:Wt,extensions:An({},$e)}:void 0,gi=((G=(W=r.vectorProperties)==null?void 0:W._OutlineColor)!=null?G:[0,0,0]).map(Ds),I=((H=(B=r.floatProperties)==null?void 0:B._OutlineColorMode)!=null?H:0)===1?(z=(L=r.floatProperties)==null?void 0:L._OutlineLightingMix)!=null?z:1:0,$=(q=r.textureProperties)==null?void 0:q._UvAnimMaskTexture,J=$!=null?{index:$,extensions:An({},$e)}:void 0,le=(X=(de=r.floatProperties)==null?void 0:de._UvAnimScrollX)!=null?X:0,Q=(he=(ce=r.floatProperties)==null?void 0:ce._UvAnimScrollY)!=null?he:0;Q!=null&&(Q=-Q);let ge=(we=(ue=r.floatProperties)==null?void 0:ue._UvAnimRotation)!=null?we:0,Re={specVersion:"1.0",transparentWithZWrite:De,renderQueueOffsetNumber:qe,shadeColorFactor:Z,shadeMultiplyTexture:Pn,shadingShiftFactor:Ot,shadingToonyFactor:_t,giEqualizationFactor:Ln,matcapFactor:Sr,matcapTexture:Zt,rimLightingMixFactor:ae,rimMultiplyTexture:Bt,parametricRimColorFactor:hi,parametricRimFresnelPowerFactor:wr,parametricRimLiftFactor:Yt,outlineWidthMode:ui,outlineWidthFactor:In,outlineWidthMultiplyTexture:Vi,outlineColorFactor:gi,outlineLightingMixFactor:I,uvAnimationMaskTexture:J,uvAnimationScrollXSpeedFactor:le,uvAnimationScrollYSpeedFactor:Q,uvAnimationRotationSpeedFactor:ge};return vf(An({},e),{pbrMetallicRoughness:{baseColorFactor:wt,baseColorTexture:tt},normalTexture:sn,emissiveTexture:an,emissiveFactor:mi,alphaMode:it,alphaCutoff:Fe,doubleSided:nt,extensions:{VRMC_materials_mtoon:Re}})}_parseV0UnlitProperties(r,e){var t,i,n,s,a;let o=r.shader==="VRM/UnlitTransparentZWrite",l=r.shader==="VRM/UnlitTransparent"||o,c=this._v0ParseRenderQueue(r),h=r.shader==="VRM/UnlitCutout",u=l?"BLEND":h?"MASK":"OPAQUE",d=h?(i=(t=r.floatProperties)==null?void 0:t._Cutoff)!=null?i:.5:void 0,m=this._portTextureTransform(r),f=((s=(n=r.vectorProperties)==null?void 0:n._Color)!=null?s:[1,1,1,1]).map(Ds),v=(a=r.textureProperties)==null?void 0:a._MainTex,g=v!=null?{index:v,extensions:An({},m)}:void 0,y={specVersion:"1.0",transparentWithZWrite:o,renderQueueOffsetNumber:c,shadeColorFactor:f,shadeMultiplyTexture:g};return vf(An({},e),{pbrMetallicRoughness:{baseColorFactor:f,baseColorTexture:g},alphaMode:u,alphaCutoff:d,extensions:{VRMC_materials_mtoon:y}})}_portTextureTransform(r){var e,t,i,n,s;let a=(e=r.vectorProperties)==null?void 0:e._MainTex;if(a==null)return{};let o=[(t=a?.[0])!=null?t:0,(i=a?.[1])!=null?i:0],l=[(n=a?.[2])!=null?n:1,(s=a?.[3])!=null?s:1];return o[1]=1-l[1]-o[1],{KHR_texture_transform:{offset:o,scale:l}}}_v0ParseRenderQueue(r){var e,t;let i=r.shader==="VRM/UnlitTransparentZWrite",n=((e=r.keywordMap)==null?void 0:e._ALPHABLEND_ON)!=null||r.shader==="VRM/UnlitTransparent"||i,s=((t=r.floatProperties)==null?void 0:t._ZWrite)===1||i,a=0;if(n){let o=r.renderQueue;o!=null&&(s?a=this._renderQueueMapTransparentZWrite.get(o):a=this._renderQueueMapTransparent.get(o))}return a}_populateRenderQueueMap(r){let e=new Set,t=new Set;r.forEach(i=>{var n,s;let a=i.shader==="VRM/UnlitTransparentZWrite",o=((n=i.keywordMap)==null?void 0:n._ALPHABLEND_ON)!=null||i.shader==="VRM/UnlitTransparent"||a,l=((s=i.floatProperties)==null?void 0:s._ZWrite)===1||a;if(o){let c=i.renderQueue;c!=null&&(l?t.add(c):e.add(c))}}),e.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${e.size} render queues for Transparent materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),t.size>10&&console.warn(`VRMMaterialsV0CompatPlugin: This VRM uses ${t.size} render queues for TransparentZWrite materials while VRM 1.0 only supports up to 10 render queues. The model might not be rendered correctly.`),Array.from(e).sort().forEach((i,n)=>{let s=Math.min(Math.max(n-e.size+1,-9),0);this._renderQueueMapTransparent.set(i,s)}),Array.from(t).sort().forEach((i,n)=>{let s=Math.min(Math.max(n,0),9);this._renderQueueMapTransparentZWrite.set(i,s)})}},yf=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),Mr=new T,ad=class extends dt{constructor(r){super(),this._attrPosition=new Qe(new Float32Array([0,0,0,0,0,0]),3),this._attrPosition.setUsage(Ep);let e=new et;e.setAttribute("position",this._attrPosition);let t=new Ti({color:16711935,depthTest:!1,depthWrite:!1});this._line=new fr(e,t),this.add(this._line),this.constraint=r}updateMatrixWorld(r){Mr.setFromMatrixPosition(this.constraint.destination.matrixWorld),this._attrPosition.setXYZ(0,Mr.x,Mr.y,Mr.z),this.constraint.source&&Mr.setFromMatrixPosition(this.constraint.source.matrixWorld),this._attrPosition.setXYZ(1,Mr.x,Mr.y,Mr.z),this._attrPosition.needsUpdate=!0,super.updateMatrixWorld(r)}};function xf(r,e){return e.set(r.elements[12],r.elements[13],r.elements[14])}var Zy=new T,$y=new T;function Ky(r,e){return r.decompose(Zy,e,$y),e}function Dl(r){return r.invert?r.invert():r.inverse(),r}var xd=class{constructor(r,e){this.destination=r,this.source=e,this.weight=1}},Jy=new T,Qy=new T,ex=new T,tx=new Me,ix=new Me,nx=new Me,rx=class extends xd{get aimAxis(){return this._aimAxis}set aimAxis(r){this._aimAxis=r,this._v3AimAxis.set(r==="PositiveX"?1:r==="NegativeX"?-1:0,r==="PositiveY"?1:r==="NegativeY"?-1:0,r==="PositiveZ"?1:r==="NegativeZ"?-1:0)}get dependencies(){let r=new Set([this.source]);return this.destination.parent&&r.add(this.destination.parent),r}constructor(r,e){super(r,e),this._aimAxis="PositiveX",this._v3AimAxis=new T(1,0,0),this._dstRestQuat=new Me}setInitState(){this._dstRestQuat.copy(this.destination.quaternion)}update(){this.destination.updateWorldMatrix(!0,!1),this.source.updateWorldMatrix(!0,!1);let r=tx.identity(),e=ix.identity();this.destination.parent&&(Ky(this.destination.parent.matrixWorld,r),Dl(e.copy(r)));let t=Jy.copy(this._v3AimAxis).applyQuaternion(this._dstRestQuat).applyQuaternion(r),i=xf(this.source.matrixWorld,Qy).sub(xf(this.destination.matrixWorld,ex)).normalize(),n=nx.setFromUnitVectors(t,i).premultiply(e).multiply(r).multiply(this._dstRestQuat);this.destination.quaternion.copy(this._dstRestQuat).slerp(n,this.weight)}};function sx(r,e){let t=[r],i=r.parent;for(;i!==null;)t.unshift(i),i=i.parent;t.forEach(n=>{e(n)})}var ax=class{constructor(){this._constraints=new Set,this._objectConstraintsMap=new Map}get constraints(){return this._constraints}addConstraint(r){this._constraints.add(r);let e=this._objectConstraintsMap.get(r.destination);e==null&&(e=new Set,this._objectConstraintsMap.set(r.destination,e)),e.add(r)}deleteConstraint(r){this._constraints.delete(r),this._objectConstraintsMap.get(r.destination).delete(r)}setInitState(){let r=new Set,e=new Set;for(let t of this._constraints)this._processConstraint(t,r,e,i=>i.setInitState())}update(){let r=new Set,e=new Set;for(let t of this._constraints)this._processConstraint(t,r,e,i=>i.update())}_processConstraint(r,e,t,i){if(t.has(r))return;if(e.has(r))throw new Error("VRMNodeConstraintManager: Circular dependency detected while updating constraints");e.add(r);let n=r.dependencies;for(let s of n)sx(s,a=>{let o=this._objectConstraintsMap.get(a);if(o)for(let l of o)this._processConstraint(l,e,t,i)});i(r),t.add(r)}},ox=new Me,lx=new Me,cx=class extends xd{get dependencies(){return new Set([this.source])}constructor(r,e){super(r,e),this._dstRestQuat=new Me,this._invSrcRestQuat=new Me}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),Dl(this._invSrcRestQuat.copy(this.source.quaternion))}update(){let r=ox.copy(this._invSrcRestQuat).multiply(this.source.quaternion),e=lx.copy(this._dstRestQuat).multiply(r);this.destination.quaternion.copy(this._dstRestQuat).slerp(e,this.weight)}},hx=new T,ux=new Me,dx=new Me,mx=class extends xd{get rollAxis(){return this._rollAxis}set rollAxis(r){this._rollAxis=r,this._v3RollAxis.set(r==="X"?1:0,r==="Y"?1:0,r==="Z"?1:0)}get dependencies(){return new Set([this.source])}constructor(r,e){super(r,e),this._rollAxis="X",this._v3RollAxis=new T(1,0,0),this._dstRestQuat=new Me,this._invDstRestQuat=new Me,this._invSrcRestQuatMulDstRestQuat=new Me}setInitState(){this._dstRestQuat.copy(this.destination.quaternion),Dl(this._invDstRestQuat.copy(this._dstRestQuat)),Dl(this._invSrcRestQuatMulDstRestQuat.copy(this.source.quaternion)).multiply(this._dstRestQuat)}update(){let r=ux.copy(this._invDstRestQuat).multiply(this.source.quaternion).multiply(this._invSrcRestQuatMulDstRestQuat),e=hx.copy(this._v3RollAxis).applyQuaternion(r),t=dx.setFromUnitVectors(e,this._v3RollAxis).premultiply(this._dstRestQuat).multiply(r);this.destination.quaternion.copy(this._dstRestQuat).slerp(t,this.weight)}},px=new Set(["1.0","1.0-beta"]),Hf=class Ga{get name(){return Ga.EXTENSION_NAME}constructor(e,t){this.parser=e,this.helperRoot=t?.helperRoot}afterRoot(e){return yf(this,null,function*(){e.userData.vrmNodeConstraintManager=yield this._import(e)})}_import(e){return yf(this,null,function*(){var t;let i=this.parser.json;if(((t=i.extensionsUsed)==null?void 0:t.indexOf(Ga.EXTENSION_NAME))===-1)return null;let n=new ax,s=yield this.parser.getDependencies("node");return s.forEach((a,o)=>{var l;let c=i.nodes[o],h=(l=c?.extensions)==null?void 0:l[Ga.EXTENSION_NAME];if(h==null)return;let u=h.specVersion;if(!px.has(u)){console.warn(`VRMNodeConstraintLoaderPlugin: Unknown ${Ga.EXTENSION_NAME} specVersion "${u}"`);return}let d=h.constraint;if(d.roll!=null){let m=this._importRollConstraint(a,s,d.roll);n.addConstraint(m)}else if(d.aim!=null){let m=this._importAimConstraint(a,s,d.aim);n.addConstraint(m)}else if(d.rotation!=null){let m=this._importRotationConstraint(a,s,d.rotation);n.addConstraint(m)}}),e.scene.updateMatrixWorld(),n.setInitState(),n})}_importRollConstraint(e,t,i){let{source:n,rollAxis:s,weight:a}=i,o=t[n],l=new mx(e,o);if(s!=null&&(l.rollAxis=s),a!=null&&(l.weight=a),this.helperRoot){let c=new ad(l);this.helperRoot.add(c)}return l}_importAimConstraint(e,t,i){let{source:n,aimAxis:s,weight:a}=i,o=t[n],l=new rx(e,o);if(s!=null&&(l.aimAxis=s),a!=null&&(l.weight=a),this.helperRoot){let c=new ad(l);this.helperRoot.add(c)}return l}_importRotationConstraint(e,t,i){let{source:n,weight:s}=i,a=t[n],o=new cx(e,a);if(s!=null&&(o.weight=s),this.helperRoot){let l=new ad(o);this.helperRoot.add(l)}return o}};Hf.EXTENSION_NAME="VRMC_node_constraint";var fx=Hf,Il=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),Md=class{},od=new T,Fs=new T,Gf=class extends Md{get type(){return"capsule"}constructor(r){var e,t,i,n;super(),this.offset=(e=r?.offset)!=null?e:new T(0,0,0),this.tail=(t=r?.tail)!=null?t:new T(0,0,0),this.radius=(i=r?.radius)!=null?i:0,this.inside=(n=r?.inside)!=null?n:!1}calculateCollision(r,e,t,i){od.setFromMatrixPosition(r),Fs.subVectors(this.tail,this.offset).applyMatrix4(r),Fs.sub(od);let n=Fs.lengthSq();i.copy(e).sub(od);let s=Fs.dot(i);s<=0||(n<=s||Fs.multiplyScalar(s/n),i.sub(Fs));let a=i.length(),o=this.inside?this.radius-t-a:a-t-this.radius;return o<0&&(i.multiplyScalar(1/a),this.inside&&i.negate()),o}},ld=new T,Mf=new Ge,Wf=class extends Md{get type(){return"plane"}constructor(r){var e,t;super(),this.offset=(e=r?.offset)!=null?e:new T(0,0,0),this.normal=(t=r?.normal)!=null?t:new T(0,0,1)}calculateCollision(r,e,t,i){i.setFromMatrixPosition(r),i.negate().add(e),Mf.getNormalMatrix(r),ld.copy(this.normal).applyNormalMatrix(Mf).normalize();let n=i.dot(ld)-t;return i.copy(ld),n}},gx=new T,jf=class extends Md{get type(){return"sphere"}constructor(r){var e,t,i;super(),this.offset=(e=r?.offset)!=null?e:new T(0,0,0),this.radius=(t=r?.radius)!=null?t:0,this.inside=(i=r?.inside)!=null?i:!1}calculateCollision(r,e,t,i){i.subVectors(e,gx.setFromMatrixPosition(r));let n=i.length(),s=this.inside?this.radius-t-n:n-t-this.radius;return s<0&&(i.multiplyScalar(1/n),this.inside&&i.negate()),s}},Rn=new T,_x=class extends et{constructor(r){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new T,this._currentTail=new T,this._shape=r,this._attrPos=new Qe(new Float32Array(396),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(264),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,r=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),r=!0);let t=Rn.copy(this._shape.tail).divideScalar(this.worldScale);this._currentTail.distanceToSquared(t)>1e-10&&(this._currentTail.copy(t),r=!0),r&&this._buildPosition()}_buildPosition(){Rn.copy(this._currentTail).sub(this._currentOffset);let r=Rn.length()/this._currentRadius;for(let i=0;i<=16;i++){let n=i/16*Math.PI;this._attrPos.setXYZ(i,-Math.sin(n),-Math.cos(n),0),this._attrPos.setXYZ(17+i,r+Math.sin(n),Math.cos(n),0),this._attrPos.setXYZ(34+i,-Math.sin(n),0,-Math.cos(n)),this._attrPos.setXYZ(51+i,r+Math.sin(n),0,Math.cos(n))}for(let i=0;i<32;i++){let n=i/16*Math.PI;this._attrPos.setXYZ(68+i,0,Math.sin(n),Math.cos(n)),this._attrPos.setXYZ(100+i,r,Math.sin(n),Math.cos(n))}let e=Math.atan2(Rn.y,Math.sqrt(Rn.x*Rn.x+Rn.z*Rn.z)),t=-Math.atan2(Rn.z,Rn.x);this.rotateZ(e),this.rotateY(t),this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let r=0;r<34;r++){let e=(r+1)%34;this._attrIndex.setXY(r*2,r,e),this._attrIndex.setXY(68+r*2,34+r,34+e)}for(let r=0;r<32;r++){let e=(r+1)%32;this._attrIndex.setXY(136+r*2,68+r,68+e),this._attrIndex.setXY(200+r*2,100+r,100+e)}this._attrIndex.needsUpdate=!0}},vx=class extends et{constructor(r){super(),this.worldScale=1,this._currentOffset=new T,this._currentNormal=new T,this._shape=r,this._attrPos=new Qe(new Float32Array(18),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(10),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1;this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),r=!0),this._currentNormal.equals(this._shape.normal)||(this._currentNormal.copy(this._shape.normal),r=!0),r&&this._buildPosition()}_buildPosition(){this._attrPos.setXYZ(0,-.5,-.5,0),this._attrPos.setXYZ(1,.5,-.5,0),this._attrPos.setXYZ(2,.5,.5,0),this._attrPos.setXYZ(3,-.5,.5,0),this._attrPos.setXYZ(4,0,0,0),this._attrPos.setXYZ(5,0,0,.25),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this.lookAt(this._currentNormal),this._attrPos.needsUpdate=!0}_buildIndex(){this._attrIndex.setXY(0,0,1),this._attrIndex.setXY(2,1,2),this._attrIndex.setXY(4,2,3),this._attrIndex.setXY(6,3,0),this._attrIndex.setXY(8,4,5),this._attrIndex.needsUpdate=!0}},yx=class extends et{constructor(r){super(),this.worldScale=1,this._currentRadius=0,this._currentOffset=new T,this._shape=r,this._attrPos=new Qe(new Float32Array(288),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(192),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1,e=this._shape.radius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,r=!0),this._currentOffset.equals(this._shape.offset)||(this._currentOffset.copy(this._shape.offset),r=!0),r&&this._buildPosition()}_buildPosition(){for(let r=0;r<32;r++){let e=r/16*Math.PI;this._attrPos.setXYZ(r,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+r,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+r,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentOffset.x,this._currentOffset.y,this._currentOffset.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let r=0;r<32;r++){let e=(r+1)%32;this._attrIndex.setXY(r*2,r,e),this._attrIndex.setXY(64+r*2,32+r,32+e),this._attrIndex.setXY(128+r*2,64+r,64+e)}this._attrIndex.needsUpdate=!0}},xx=new T,cd=class extends dt{constructor(r){if(super(),this.matrixAutoUpdate=!1,this.collider=r,this.collider.shape instanceof jf)this._geometry=new yx(this.collider.shape);else if(this.collider.shape instanceof Gf)this._geometry=new _x(this.collider.shape);else if(this.collider.shape instanceof Wf)this._geometry=new vx(this.collider.shape);else throw new Error("VRMSpringBoneColliderHelper: Unknown collider shape type detected");let e=new Ti({color:16711935,depthTest:!1,depthWrite:!1});this._line=new $i(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(r){this.collider.updateWorldMatrix(!0,!1),this.matrix.copy(this.collider.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=xx.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(r)}},Mx=class extends et{constructor(r){super(),this.worldScale=1,this._currentRadius=0,this._currentTail=new T,this._springBone=r,this._attrPos=new Qe(new Float32Array(294),3),this.setAttribute("position",this._attrPos),this._attrIndex=new Qe(new Uint16Array(194),1),this.setIndex(this._attrIndex),this._buildIndex(),this.update()}update(){let r=!1,e=this._springBone.settings.hitRadius/this.worldScale;this._currentRadius!==e&&(this._currentRadius=e,r=!0),this._currentTail.equals(this._springBone.initialLocalChildPosition)||(this._currentTail.copy(this._springBone.initialLocalChildPosition),r=!0),r&&this._buildPosition()}_buildPosition(){for(let r=0;r<32;r++){let e=r/16*Math.PI;this._attrPos.setXYZ(r,Math.cos(e),Math.sin(e),0),this._attrPos.setXYZ(32+r,0,Math.cos(e),Math.sin(e)),this._attrPos.setXYZ(64+r,Math.sin(e),0,Math.cos(e))}this.scale(this._currentRadius,this._currentRadius,this._currentRadius),this.translate(this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.setXYZ(96,0,0,0),this._attrPos.setXYZ(97,this._currentTail.x,this._currentTail.y,this._currentTail.z),this._attrPos.needsUpdate=!0}_buildIndex(){for(let r=0;r<32;r++){let e=(r+1)%32;this._attrIndex.setXY(r*2,r,e),this._attrIndex.setXY(64+r*2,32+r,32+e),this._attrIndex.setXY(128+r*2,64+r,64+e)}this._attrIndex.setXY(192,96,97),this._attrIndex.needsUpdate=!0}},bx=new T,Sx=class extends dt{constructor(r){super(),this.matrixAutoUpdate=!1,this.springBone=r,this._geometry=new Mx(this.springBone);let e=new Ti({color:16776960,depthTest:!1,depthWrite:!1});this._line=new $i(this._geometry,e),this.add(this._line)}dispose(){this._geometry.dispose()}updateMatrixWorld(r){this.springBone.bone.updateWorldMatrix(!0,!1),this.matrix.copy(this.springBone.bone.matrixWorld);let e=this.matrix.elements;this._geometry.worldScale=bx.set(e[0],e[1],e[2]).length(),this._geometry.update(),super.updateMatrixWorld(r)}},hd=class extends Mt{constructor(r){super(),this.colliderMatrix=new Pe,this.shape=r}updateWorldMatrix(r,e){super.updateWorldMatrix(r,e),wx(this.colliderMatrix,this.matrixWorld,this.shape.offset)}};function wx(r,e,t){let i=e.elements;r.copy(e),t&&(r.elements[12]=i[0]*t.x+i[4]*t.y+i[8]*t.z+i[12],r.elements[13]=i[1]*t.x+i[5]*t.y+i[9]*t.z+i[13],r.elements[14]=i[2]*t.x+i[6]*t.y+i[10]*t.z+i[14])}var Tx=new Pe;function Ex(r){return r.invert?r.invert():r.getInverse(Tx.copy(r)),r}var Ax=class{constructor(r){this._inverseCache=new Pe,this._shouldUpdateInverse=!0,this.matrix=r;let e={set:(t,i,n)=>(this._shouldUpdateInverse=!0,t[i]=n,!0)};this._originalElements=r.elements,r.elements=new Proxy(r.elements,e)}get inverse(){return this._shouldUpdateInverse&&(Ex(this._inverseCache.copy(this.matrix)),this._shouldUpdateInverse=!1),this._inverseCache}revert(){this.matrix.elements=this._originalElements}},ud=new Pe,Bs=new T,Va=new T,za=new T,Ha=new T,Rx=new Pe,Cx=class{constructor(r,e,t={},i=[]){this._currentTail=new T,this._prevTail=new T,this._boneAxis=new T,this._worldSpaceBoneLength=0,this._center=null,this._initialLocalMatrix=new Pe,this._initialLocalRotation=new Me,this._initialLocalChildPosition=new T;var n,s,a,o,l,c;this.bone=r,this.bone.matrixAutoUpdate=!1,this.child=e,this.settings={hitRadius:(n=t.hitRadius)!=null?n:0,stiffness:(s=t.stiffness)!=null?s:1,gravityPower:(a=t.gravityPower)!=null?a:0,gravityDir:(l=(o=t.gravityDir)==null?void 0:o.clone())!=null?l:new T(0,-1,0),dragForce:(c=t.dragForce)!=null?c:.4},this.colliderGroups=i}get dependencies(){let r=new Set,e=this.bone.parent;e&&r.add(e);for(let t=0;t<this.colliderGroups.length;t++)for(let i=0;i<this.colliderGroups[t].colliders.length;i++)r.add(this.colliderGroups[t].colliders[i]);return r}get center(){return this._center}set center(r){var e;(e=this._center)!=null&&e.userData.inverseCacheProxy&&(this._center.userData.inverseCacheProxy.revert(),delete this._center.userData.inverseCacheProxy),this._center=r,this._center&&(this._center.userData.inverseCacheProxy||(this._center.userData.inverseCacheProxy=new Ax(this._center.matrixWorld)))}get initialLocalChildPosition(){return this._initialLocalChildPosition}get _parentMatrixWorld(){return this.bone.parent?this.bone.parent.matrixWorld:ud}setInitState(){this._initialLocalMatrix.copy(this.bone.matrix),this._initialLocalRotation.copy(this.bone.quaternion),this.child?this._initialLocalChildPosition.copy(this.child.position):this._initialLocalChildPosition.copy(this.bone.position).normalize().multiplyScalar(.07);let r=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(r),this._prevTail.copy(this._currentTail),this._boneAxis.copy(this._initialLocalChildPosition).normalize()}reset(){this.bone.quaternion.copy(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix);let r=this._getMatrixWorldToCenter();this.bone.localToWorld(this._currentTail.copy(this._initialLocalChildPosition)).applyMatrix4(r),this._prevTail.copy(this._currentTail)}update(r){if(r<=0)return;this._calcWorldSpaceBoneLength();let e=Va.copy(this._boneAxis).transformDirection(this._initialLocalMatrix).transformDirection(this._parentMatrixWorld);Ha.copy(this._currentTail).add(Bs.subVectors(this._currentTail,this._prevTail).multiplyScalar(1-this.settings.dragForce)).applyMatrix4(this._getMatrixCenterToWorld()).addScaledVector(e,this.settings.stiffness*r).addScaledVector(this.settings.gravityDir,this.settings.gravityPower*r),za.setFromMatrixPosition(this.bone.matrixWorld),Ha.sub(za).normalize().multiplyScalar(this._worldSpaceBoneLength).add(za),this._collision(Ha),this._prevTail.copy(this._currentTail),this._currentTail.copy(Ha).applyMatrix4(this._getMatrixWorldToCenter());let t=Rx.multiplyMatrices(this._parentMatrixWorld,this._initialLocalMatrix).invert();this.bone.quaternion.setFromUnitVectors(this._boneAxis,Bs.copy(Ha).applyMatrix4(t).normalize()).premultiply(this._initialLocalRotation),this.bone.updateMatrix(),this.bone.matrixWorld.multiplyMatrices(this._parentMatrixWorld,this.bone.matrix)}_collision(r){for(let e=0;e<this.colliderGroups.length;e++)for(let t=0;t<this.colliderGroups[e].colliders.length;t++){let i=this.colliderGroups[e].colliders[t],n=i.shape.calculateCollision(i.colliderMatrix,r,this.settings.hitRadius,Bs);if(n<0){r.addScaledVector(Bs,-n),r.sub(za);let s=r.length();r.multiplyScalar(this._worldSpaceBoneLength/s).add(za)}}}_calcWorldSpaceBoneLength(){Bs.setFromMatrixPosition(this.bone.matrixWorld),this.child?Va.setFromMatrixPosition(this.child.matrixWorld):(Va.copy(this._initialLocalChildPosition),Va.applyMatrix4(this.bone.matrixWorld)),this._worldSpaceBoneLength=Bs.sub(Va).length()}_getMatrixCenterToWorld(){return this._center?this._center.matrixWorld:ud}_getMatrixWorldToCenter(){return this._center?this._center.userData.inverseCacheProxy.inverse:ud}};function Px(r,e){let t=[],i=r;for(;i!==null;)t.unshift(i),i=i.parent;t.forEach(n=>{e(n)})}function vd(r,e){r.children.forEach(t=>{e(t)||vd(t,e)})}function Lx(r){var e;let t=new Map;for(let i of r){let n=i;do{let s=((e=t.get(n))!=null?e:0)+1;if(s===r.size)return n;t.set(n,s),n=n.parent}while(n!==null)}return null}var bf=class{constructor(){this._joints=new Set,this._sortedJoints=[],this._hasWarnedCircularDependency=!1,this._ancestors=[],this._objectSpringBonesMap=new Map,this._isSortedJointsDirty=!1,this._relevantChildrenUpdated=this._relevantChildrenUpdated.bind(this)}get joints(){return this._joints}get springBones(){return console.warn("VRMSpringBoneManager: springBones is deprecated. use joints instead."),this._joints}get colliderGroups(){let r=new Set;return this._joints.forEach(e=>{e.colliderGroups.forEach(t=>{r.add(t)})}),Array.from(r)}get colliders(){let r=new Set;return this.colliderGroups.forEach(e=>{e.colliders.forEach(t=>{r.add(t)})}),Array.from(r)}addJoint(r){this._joints.add(r);let e=this._objectSpringBonesMap.get(r.bone);e==null&&(e=new Set,this._objectSpringBonesMap.set(r.bone,e)),e.add(r),this._isSortedJointsDirty=!0}addSpringBone(r){console.warn("VRMSpringBoneManager: addSpringBone() is deprecated. use addJoint() instead."),this.addJoint(r)}deleteJoint(r){this._joints.delete(r),this._objectSpringBonesMap.get(r.bone).delete(r),this._isSortedJointsDirty=!0}deleteSpringBone(r){console.warn("VRMSpringBoneManager: deleteSpringBone() is deprecated. use deleteJoint() instead."),this.deleteJoint(r)}setInitState(){this._sortJoints();for(let r=0;r<this._sortedJoints.length;r++){let e=this._sortedJoints[r];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.setInitState()}}reset(){this._sortJoints();for(let r=0;r<this._sortedJoints.length;r++){let e=this._sortedJoints[r];e.bone.updateMatrix(),e.bone.updateWorldMatrix(!1,!1),e.reset()}}update(r){this._sortJoints();for(let e=0;e<this._ancestors.length;e++)this._ancestors[e].updateWorldMatrix(e===0,!1);for(let e=0;e<this._sortedJoints.length;e++){let t=this._sortedJoints[e];t.bone.updateMatrix(),t.bone.updateWorldMatrix(!1,!1),t.update(r),vd(t.bone,this._relevantChildrenUpdated)}}_sortJoints(){if(!this._isSortedJointsDirty)return;let r=[],e=new Set,t=new Set,i=new Set;for(let s of this._joints)this._insertJointSort(s,e,t,r,i);this._sortedJoints=r;let n=Lx(i);this._ancestors=[],n&&(this._ancestors.push(n),vd(n,s=>{var a,o;return((o=(a=this._objectSpringBonesMap.get(s))==null?void 0:a.size)!=null?o:0)>0?!0:(this._ancestors.push(s),!1)})),this._isSortedJointsDirty=!1}_insertJointSort(r,e,t,i,n){if(t.has(r))return;if(e.has(r)){this._hasWarnedCircularDependency||(console.warn("VRMSpringBoneManager: Circular dependency detected"),this._hasWarnedCircularDependency=!0);return}e.add(r);let s=r.dependencies;for(let a of s){let o=!1,l=null;Px(a,c=>{let h=this._objectSpringBonesMap.get(c);if(h)for(let u of h)o=!0,this._insertJointSort(u,e,t,i,n);else o||(l=c)}),l&&n.add(l)}i.push(r),t.add(r)}_relevantChildrenUpdated(r){var e,t;return((t=(e=this._objectSpringBonesMap.get(r))==null?void 0:e.size)!=null?t:0)>0?!0:(r.updateWorldMatrix(!1,!1),!1)}},Sf="VRMC_springBone_extended_collider",Ix=new Set(["1.0","1.0-beta"]),Nx=new Set(["1.0"]),Xf=class zs{get name(){return zs.EXTENSION_NAME}constructor(e,t){var i;this.parser=e,this.jointHelperRoot=t?.jointHelperRoot,this.colliderHelperRoot=t?.colliderHelperRoot,this.useExtendedColliders=(i=t?.useExtendedColliders)!=null?i:!0}afterRoot(e){return Il(this,null,function*(){e.userData.vrmSpringBoneManager=yield this._import(e)})}_import(e){return Il(this,null,function*(){let t=yield this._v1Import(e);if(t!=null)return t;let i=yield this._v0Import(e);return i??null})}_v1Import(e){return Il(this,null,function*(){var t,i,n,s,a;let o=e.parser.json;if(((t=o.extensionsUsed)==null?void 0:t.indexOf(zs.EXTENSION_NAME))===-1)return null;let l=new bf,c=yield e.parser.getDependencies("node"),h=(i=o.extensions)==null?void 0:i[zs.EXTENSION_NAME];if(!h)return null;let u=h.specVersion;if(!Ix.has(u))return console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${zs.EXTENSION_NAME} specVersion "${u}"`),null;let d=(n=h.colliders)==null?void 0:n.map((f,v)=>{var g,y,x,b,S,P,C,O,F,E,R,j,Y,K,ee;let ne=c[f.node];if(ne==null)return console.warn(`VRMSpringBoneLoaderPlugin: The collider #${v} attempted to reference a node #${f.node} but not found. Skipping the collider`),null;let oe=f.shape,fe=(g=f.extensions)==null?void 0:g[Sf];if(this.useExtendedColliders&&fe!=null){let me=fe.specVersion;if(!Nx.has(me))console.warn(`VRMSpringBoneLoaderPlugin: Unknown ${Sf} specVersion "${me}". Fallbacking to the ${zs.EXTENSION_NAME} definition`);else{let Se=fe.shape;if(Se.sphere)return this._importSphereCollider(ne,{offset:new T().fromArray((y=Se.sphere.offset)!=null?y:[0,0,0]),radius:(x=Se.sphere.radius)!=null?x:0,inside:(b=Se.sphere.inside)!=null?b:!1});if(Se.capsule)return this._importCapsuleCollider(ne,{offset:new T().fromArray((S=Se.capsule.offset)!=null?S:[0,0,0]),radius:(P=Se.capsule.radius)!=null?P:0,tail:new T().fromArray((C=Se.capsule.tail)!=null?C:[0,0,0]),inside:(O=Se.capsule.inside)!=null?O:!1});if(Se.plane)return this._importPlaneCollider(ne,{offset:new T().fromArray((F=Se.plane.offset)!=null?F:[0,0,0]),normal:new T().fromArray((E=Se.plane.normal)!=null?E:[0,0,1])})}}if(oe.sphere)return this._importSphereCollider(ne,{offset:new T().fromArray((R=oe.sphere.offset)!=null?R:[0,0,0]),radius:(j=oe.sphere.radius)!=null?j:0,inside:!1});if(oe.capsule)return this._importCapsuleCollider(ne,{offset:new T().fromArray((Y=oe.capsule.offset)!=null?Y:[0,0,0]),radius:(K=oe.capsule.radius)!=null?K:0,tail:new T().fromArray((ee=oe.capsule.tail)!=null?ee:[0,0,0]),inside:!1});console.warn(`VRMSpringBoneLoaderPlugin: The collider #${v} has no valid shape. Skipping the collider`)}),m=(s=h.colliderGroups)==null?void 0:s.map((f,v)=>{var g;return{colliders:((g=f.colliders)!=null?g:[]).map(y=>{let x=d?.[y];return x??(console.warn(`VRMSpringBoneLoaderPlugin: The collider group #${v} attempted to reference a collider #${y} but not found. Skipping the collider`),null)}).filter(y=>y!=null),name:f.name}});return(a=h.springs)==null||a.forEach((f,v)=>{var g;let y=f.joints,x=(g=f.colliderGroups)==null?void 0:g.map(P=>{let C=m?.[P];return C??(console.warn(`VRMSpringBoneLoaderPlugin: The spring #${v} attempted to reference a collider group #${P} but not found. Skipping the collider group`),null)}).filter(P=>P!=null),b=f.center!=null?c[f.center]:void 0,S;y.forEach(P=>{if(S){let C=S.node,O=c[C],F=P.node,E=c[F],R={hitRadius:S.hitRadius,dragForce:S.dragForce,gravityPower:S.gravityPower,stiffness:S.stiffness,gravityDir:S.gravityDir!=null?new T().fromArray(S.gravityDir):void 0},j=this._importJoint(O,E,R,x);b&&(j.center=b),l.addJoint(j)}S=P})}),l.setInitState(),l})}_v0Import(e){return Il(this,null,function*(){var t,i,n;let s=e.parser.json;if(((t=s.extensionsUsed)==null?void 0:t.indexOf("VRM"))===-1)return null;let a=(i=s.extensions)==null?void 0:i.VRM,o=a?.secondaryAnimation;if(!o)return null;let l=o?.boneGroups;if(!l)return null;let c=new bf,h=yield e.parser.getDependencies("node"),u=(n=o.colliderGroups)==null?void 0:n.map((d,m)=>{var f;let v=h[d.node];return v==null?(console.warn(`VRMSpringBoneLoaderPlugin: The collider group #${m} attempted to reference a node #${d.node} but not found. Skipping the collider group`),null):{colliders:((f=d.colliders)!=null?f:[]).map((g,y)=>{var x,b,S;let P=new T(0,0,0);return g.offset&&P.set((x=g.offset.x)!=null?x:0,(b=g.offset.y)!=null?b:0,g.offset.z?-g.offset.z:0),this._importSphereCollider(v,{offset:P,radius:(S=g.radius)!=null?S:0,inside:!1})})}});return l?.forEach((d,m)=>{let f=d.bones;f&&f.forEach(v=>{var g,y,x,b;let S=h[v];if(S==null){console.warn(`VRMSpringBoneLoaderPlugin: The spring bone group #${m} attempted to reference a node #${v} but not found. Skipping the node`);return}let P=new T;d.gravityDir?P.set((g=d.gravityDir.x)!=null?g:0,(y=d.gravityDir.y)!=null?y:0,(x=d.gravityDir.z)!=null?x:0):P.set(0,-1,0);let C=d.center!=null?h[d.center]:void 0,O={hitRadius:d.hitRadius,dragForce:d.dragForce,gravityPower:d.gravityPower,stiffness:d.stiffiness,gravityDir:P},F=(b=d.colliderGroups)==null?void 0:b.map(E=>{let R=u?.[E];return R??(console.warn(`VRMSpringBoneLoaderPlugin: The spring #${m} attempted to reference a collider group #${E} but not found. Skipping the collider group`),null)}).filter(E=>E!=null);S.traverse(E=>{var R;let j=(R=E.children[0])!=null?R:null,Y=this._importJoint(E,j,O,F);C&&(Y.center=C),c.addJoint(Y)})})}),e.scene.updateMatrixWorld(),c.setInitState(),c})}_importJoint(e,t,i,n){let s=new Cx(e,t,i,n);if(this.jointHelperRoot){let a=new Sx(s);this.jointHelperRoot.add(a),a.renderOrder=this.jointHelperRoot.renderOrder}return s}_importSphereCollider(e,t){let i=new jf(t),n=new hd(i);if(e.add(n),this.colliderHelperRoot){let s=new cd(n);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return n}_importCapsuleCollider(e,t){let i=new Gf(t),n=new hd(i);if(e.add(n),this.colliderHelperRoot){let s=new cd(n);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return n}_importPlaneCollider(e,t){let i=new Wf(t),n=new hd(i);if(e.add(n),this.colliderHelperRoot){let s=new cd(n);this.colliderHelperRoot.add(s),s.renderOrder=this.colliderHelperRoot.renderOrder}return n}};Xf.EXTENSION_NAME="VRMC_springBone";var kx=Xf,qf=class{get name(){return"VRMLoaderPlugin"}constructor(r,e){var t,i,n,s,a,o,l,c,h,u;this.parser=r;let d=e?.helperRoot,m=e?.autoUpdateHumanBones;this.expressionPlugin=(t=e?.expressionPlugin)!=null?t:new Kv(r),this.firstPersonPlugin=(i=e?.firstPersonPlugin)!=null?i:new Qv(r),this.humanoidPlugin=(n=e?.humanoidPlugin)!=null?n:new ay(r,{helperRoot:d,autoUpdateHumanBones:m}),this.lookAtPlugin=(s=e?.lookAtPlugin)!=null?s:new My(r,{helperRoot:d}),this.metaPlugin=(a=e?.metaPlugin)!=null?a:new wy(r),this.mtoonMaterialPlugin=(o=e?.mtoonMaterialPlugin)!=null?o:new By(r),this.materialsHDREmissiveMultiplierPlugin=(l=e?.materialsHDREmissiveMultiplierPlugin)!=null?l:new zy(r),this.materialsV0CompatPlugin=(c=e?.materialsV0CompatPlugin)!=null?c:new Yy(r),this.springBonePlugin=(h=e?.springBonePlugin)!=null?h:new kx(r,{colliderHelperRoot:d,jointHelperRoot:d}),this.nodeConstraintPlugin=(u=e?.nodeConstraintPlugin)!=null?u:new fx(r,{helperRoot:d})}beforeRoot(){return Cl(this,null,function*(){yield this.materialsV0CompatPlugin.beforeRoot(),yield this.mtoonMaterialPlugin.beforeRoot()})}loadMesh(r){return Cl(this,null,function*(){return yield this.mtoonMaterialPlugin.loadMesh(r)})}getMaterialType(r){let e=this.mtoonMaterialPlugin.getMaterialType(r);return e??null}extendMaterialParams(r,e){return Cl(this,null,function*(){yield this.materialsHDREmissiveMultiplierPlugin.extendMaterialParams(r,e),yield this.mtoonMaterialPlugin.extendMaterialParams(r,e)})}afterRoot(r){return Cl(this,null,function*(){yield this.metaPlugin.afterRoot(r),yield this.humanoidPlugin.afterRoot(r),yield this.expressionPlugin.afterRoot(r),yield this.lookAtPlugin.afterRoot(r),yield this.firstPersonPlugin.afterRoot(r),yield this.springBonePlugin.afterRoot(r),yield this.nodeConstraintPlugin.afterRoot(r),yield this.mtoonMaterialPlugin.afterRoot(r);let e=r.userData.vrmMeta,t=r.userData.vrmHumanoid;if(e&&t){let i=new Ey({scene:r.scene,expressionManager:r.userData.vrmExpressionManager,firstPerson:r.userData.vrmFirstPerson,humanoid:t,lookAt:r.userData.vrmLookAt,meta:e,materials:r.userData.vrmMToonMaterials,springBoneManager:r.userData.vrmSpringBoneManager,nodeConstraintManager:r.userData.vrmNodeConstraintManager});r.userData.vrm=i}})}};function Ux(r){let e=new Set;return r.traverse(t=>{if(!t.isMesh)return;let i=t;e.add(i)}),e}function wf(r,e,t){if(e.size===1){let s=e.values().next().value;if(s.weight===1)return r[s.index]}let i=new Float32Array(r[0].count*3),n=0;if(t)n=1;else for(let s of e)n+=s.weight;for(let s of e){let a=r[s.index],o=s.weight/n;for(let l=0;l<a.count;l++)i[l*3+0]+=a.getX(l)*o,i[l*3+1]+=a.getY(l)*o,i[l*3+2]+=a.getZ(l)*o}return new Qe(i,3)}function Ox(r){var e;let t=Ux(r.scene),i=new Map,n=(e=r.expressionManager)==null?void 0:e.expressionMap;if(n!=null)for(let[s,a]of Object.entries(n)){let o=new Set;for(let l of a.binds)if(l instanceof Ol){if(l.weight!==0)for(let c of l.primitives){let h=i.get(c);h==null&&(h=new Map,i.set(c,h));let u=h.get(s);u==null&&(u=new Set,h.set(s,u)),u.add(l)}o.add(l)}for(let l of o)a.deleteBind(l)}for(let s of t){let a=i.get(s);if(a==null)continue;let o=s.geometry.morphAttributes;s.geometry.morphAttributes={};let l=s.geometry.clone();s.geometry=l;let c=l.morphTargetsRelative,h=o.position!=null,u=o.normal!=null,d={},m={},f=[];if(h||u){h&&(d.position=[]),u&&(d.normal=[]);let v=0;for(let[g,y]of a)h&&(d.position[v]=wf(o.position,y,c)),u&&(d.normal[v]=wf(o.normal,y,c)),n?.[g].addBind(new Ol({index:v,weight:1,primitives:[s]})),m[g]=v,f.push(0),v++}l.morphAttributes=d,s.morphTargetDictionary=m,s.morphTargetInfluences=f}}function Fl(r,e,t){if(r.getComponent)return r.getComponent(e,t);{let i=r.array[e*r.itemSize+t];return r.normalized&&(i=We.denormalize(i,r.array)),i}}function Yf(r,e,t,i){r.setComponent?r.setComponent(e,t,i):(r.normalized&&(i=We.normalize(i,r.array)),r.array[e*r.itemSize+t]=i)}function Dx(r){var e;let t=Fx(r),i=new Set;for(let u of t)i.has(u.geometry)&&(u.geometry=Wx(u.geometry)),i.add(u.geometry);let n=new Map;for(let u of i){let d=u.getAttribute("skinIndex"),m=(e=n.get(d))!=null?e:new Map;n.set(d,m);let f=u.getAttribute("skinWeight"),v=Bx(d,f);m.set(f,v)}let s=new Map;for(let u of t){let d=Vx(u,n);s.set(u,d)}let a=[];for(let[u,d]of s){let m=!1;for(let f of a)if(zx(d,f.boneInverseMap)){m=!0,f.meshes.add(u);for(let[v,g]of d)f.boneInverseMap.set(v,g);break}m||a.push({boneInverseMap:d,meshes:new Set([u])})}let o=new Map,l=new dd,c=new dd,h=new dd;for(let u of a){let{boneInverseMap:d,meshes:m}=u,f=Array.from(d.keys()),v=Array.from(d.values()),g=new Zi(f,v),y=c.getOrCreate(g);for(let x of m){let b=x.geometry.getAttribute("skinIndex"),S=l.getOrCreate(b),P=x.skeleton.bones,C=P.map(E=>h.getOrCreate(E)).join(","),O=`${S};${y};${C}`,F=o.get(O);F==null&&(F=b.clone(),Hx(F,P,f),o.set(O,F)),x.geometry.setAttribute("skinIndex",F)}for(let x of m)x.bind(g,new Pe)}}function Fx(r){let e=new Set;return r.traverse(t=>{if(!t.isSkinnedMesh)return;let i=t;e.add(i)}),e}function Bx(r,e){let t=new Set;for(let i=0;i<r.count;i++)for(let n=0;n<r.itemSize;n++){let s=Fl(r,i,n);Fl(e,i,n)!==0&&t.add(s)}return t}function Vx(r,e){let t=new Map,i=r.skeleton,n=r.geometry,s=n.getAttribute("skinIndex"),a=n.getAttribute("skinWeight"),o=e.get(s),l=o?.get(a);if(!l)throw new Error("Unreachable. attributeUsedIndexSetMap does not know the skin index attribute or the skin weight attribute.");for(let c of l)t.set(i.bones[c],i.boneInverses[c]);return t}function zx(r,e){for(let[t,i]of r.entries()){let n=e.get(t);if(n!=null&&!Gx(i,n))return!1}return!0}function Hx(r,e,t){let i=new Map;for(let s of e)i.set(s,i.size);let n=new Map;for(let[s,a]of t.entries()){let o=i.get(a);n.set(o,s)}for(let s=0;s<r.count;s++)for(let a=0;a<r.itemSize;a++){let o=Fl(r,s,a),l=n.get(o);Yf(r,s,a,l)}r.needsUpdate=!0}function Gx(r,e,t){if(t=t||1e-4,r.elements.length!=e.elements.length)return!1;for(let i=0,n=r.elements.length;i<n;i++)if(Math.abs(r.elements[i]-e.elements[i])>t)return!1;return!0}var dd=class{constructor(){this._objectIndexMap=new Map,this._index=0}get(r){return this._objectIndexMap.get(r)}getOrCreate(r){let e=this._objectIndexMap.get(r);return e==null&&(e=this._index,this._objectIndexMap.set(r,e),this._index++),e}};function Wx(r){var e,t,i,n;let s=new et;s.name=r.name,s.setIndex(r.index);for(let[a,o]of Object.entries(r.attributes))s.setAttribute(a,o);for(let[a,o]of Object.entries(r.morphAttributes)){let l=a;s.morphAttributes[l]=o.concat()}s.morphTargetsRelative=r.morphTargetsRelative,s.groups=[];for(let a of r.groups)s.addGroup(a.start,a.count,a.materialIndex);return s.boundingSphere=(t=(e=r.boundingSphere)==null?void 0:e.clone())!=null?t:null,s.boundingBox=(n=(i=r.boundingBox)==null?void 0:i.clone())!=null?n:null,s.drawRange.start=r.drawRange.start,s.drawRange.count=r.drawRange.count,s.userData=r.userData,s}function Tf(r){if(Object.values(r).forEach(e=>{e!=null&&e.isTexture&&e.dispose()}),r.isShaderMaterial){let e=r.uniforms;e&&Object.values(e).forEach(t=>{let i=t.value;i!=null&&i.isTexture&&i.dispose()})}r.dispose()}function jx(r){let e=r.geometry;e&&e.dispose();let t=r.skeleton;t&&t.dispose();let i=r.material;i&&(Array.isArray(i)?i.forEach(n=>Tf(n)):i&&Tf(i))}function Xx(r){r.traverse(jx)}function qx(r,e){var t,i;console.warn("VRMUtils.removeUnnecessaryJoints: removeUnnecessaryJoints is deprecated. Use combineSkeletons instead. combineSkeletons contributes more to the performance improvement. This function will be removed in the next major version.");let n=(t=e?.experimentalSameBoneCounts)!=null?t:!1,s=[];r.traverse(l=>{l.type==="SkinnedMesh"&&s.push(l)});let a=new Map,o=0;for(let l of s){let c=l.geometry.getAttribute("skinIndex");if(a.has(c))continue;let h=new Map,u=new Map;for(let d=0;d<c.count;d++)for(let m=0;m<c.itemSize;m++){let f=Fl(c,d,m),v=h.get(f);v==null&&(v=h.size,h.set(f,v),u.set(v,f)),Yf(c,d,m,v)}c.needsUpdate=!0,a.set(c,u),o=Math.max(o,h.size)}for(let l of s){let c=l.geometry.getAttribute("skinIndex"),h=a.get(c),u=[],d=[],m=n?o:h.size;for(let v=0;v<m;v++){let g=(i=h.get(v))!=null?i:0;u.push(l.skeleton.bones[g]),d.push(l.skeleton.boneInverses[g])}let f=new Zi(u,d);l.bind(f,new Pe)}}function Yx(r,e){let t=r.position.count,i=new Array(t),n=0,s=e.array;for(let a=0;a<s.length;a++){let o=s[a];i[o]||(i[o]=!0,n++)}return{isVertexUsed:i,vertexCount:t,verticesUsed:n}}function Zx(r){let e=[],t=[],i=0;for(let n=0;n<r.length;n++)if(r[n]){let s=i++;e[n]=s,t[s]=n}return{originalIndexNewIndexMap:e,newIndexOriginalIndexMap:t}}function $x(r,e){var t,i,n,s;e.name=r.name,e.morphTargetsRelative=r.morphTargetsRelative,r.groups.forEach(a=>{e.addGroup(a.start,a.count,a.materialIndex)}),e.boundingBox=(i=(t=r.boundingBox)==null?void 0:t.clone())!=null?i:null,e.boundingSphere=(s=(n=r.boundingSphere)==null?void 0:n.clone())!=null?s:null,e.setDrawRange(r.drawRange.start,r.drawRange.count),e.userData=r.userData}function Kx(r,e,t){let i=e.array,n=new i.constructor(i.length);for(let s=0;s<i.length;s++){let a=i[s];n[s]=t[a]}r.setIndex(new Qe(n,e.itemSize,e.normalized))}function Bl(r,e,t){let i=r.constructor,n=new i(e.length*t),s=!0;for(let a=0;a<e.length;a++){let o=e[a]*t,l=a*t;for(let c=0;c<t;c++){let h=r[o+c];n[l+c]=h,s=s&&h===0}}return[n,s]}function Jx(r){var e;let t=new Map,i=[];for(let[n,s]of Object.entries(r))if(s.isInterleavedBufferAttribute){let a=s,o=a.data,l=(e=t.get(o))!=null?e:[];t.set(o,l),l.push([n,a])}else{let a=s;i.push([n,a])}return[t,i]}function Qx(r,e,t){let[i,n]=Jx(e);for(let[s,a]of i){let o=s.array,{stride:l}=s,[c,h]=Bl(o,t,l),u=new dr(c,l);u.setUsage(s.usage);for(let[d,m]of a){let{itemSize:f,offset:v,normalized:g}=m,y=new mr(u,f,v,g);r.setAttribute(d,y)}}for(let[s,a]of n){let o=a.array,{itemSize:l,normalized:c}=a,[h,u]=Bl(o,t,l);r.setAttribute(s,new Qe(h,l,c))}}function eM(r){var e;let t=new Map,i=[];for(let[n,s]of Object.entries(r)){let a=n;for(let o=0;o<s.length;o++){let l=s[o];if(l.isInterleavedBufferAttribute){let c=l,h=c.data,u=(e=t.get(h))!=null?e:[];t.set(h,u),u.push([a,o,c])}else{let c=l;i.push([a,o,c])}}}return[t,i]}function tM(r,e,t){var i,n;let s=!0,[a,o]=eM(e),l={};for(let[c,h]of a){let u=c.array,{stride:d}=c,[m,f]=Bl(u,t,d);s=s&&f;let v=new dr(m,d);v.setUsage(c.usage);for(let[g,y,x]of h){let{itemSize:b,offset:S,normalized:P}=x,C=new mr(v,b,S,P);(i=l[g])!=null||(l[g]=[]),l[g][y]=C}}for(let[c,h,u]of o){let d=u,m=d.array,{itemSize:f,normalized:v}=d,[g,y]=Bl(m,t,f);s=s&&y,(n=l[c])!=null||(l[c]=[]),l[c][h]=new Qe(g,f,v)}r.morphAttributes=s?{}:l}function iM(r){let e=new Map;r.traverse(t=>{if(!t.isMesh)return;let i=t,n=i.geometry,s=n.index;if(s==null)return;let a=e.get(n);if(a!=null){i.geometry=a;return}let{isVertexUsed:o,vertexCount:l,verticesUsed:c}=Yx(n.attributes,s);if(c===l)return;let{originalIndexNewIndexMap:h,newIndexOriginalIndexMap:u}=Zx(o),d=new et;$x(n,d),e.set(n,d),Kx(d,s,h),Qx(d,n.attributes,u),tM(d,n.morphAttributes,u),i.geometry=d}),Array.from(e.keys()).forEach(t=>{t.dispose()})}function nM(r){var e;((e=r.meta)==null?void 0:e.metaVersion)==="0"&&(r.scene.rotation.y=Math.PI)}var ci=class{constructor(){}};ci.combineMorphs=Ox,ci.combineSkeletons=Dx,ci.deepDispose=Xx,ci.removeUnnecessaryJoints=qx,ci.removeUnnecessaryVertices=iM,ci.rotateVRM0=nM;var Zf=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),nn=(r,e,t)=>new Promise((i,n)=>{var s=l=>{try{o(t.next(l))}catch(c){n(c)}},a=l=>{try{o(t.throw(l))}catch(c){n(c)}},o=l=>l.done?i(l.value):Promise.resolve(l.value).then(s,a);o((t=t.apply(r,e)).next())}),$f=class extends Mt{constructor(r){super(),this.weight=0,this.isBinary=!1,this.overrideBlink="none",this.overrideLookAt="none",this.overrideMouth="none",this._binds=[],this.name=`VRMExpression_${r}`,this.expressionName=r,this.type="VRMExpression",this.visible=!1}get binds(){return this._binds}get overrideBlinkAmount(){return this.overrideBlink==="block"?0<this.outputWeight?1:0:this.overrideBlink==="blend"?this.outputWeight:0}get overrideLookAtAmount(){return this.overrideLookAt==="block"?0<this.outputWeight?1:0:this.overrideLookAt==="blend"?this.outputWeight:0}get overrideMouthAmount(){return this.overrideMouth==="block"?0<this.outputWeight?1:0:this.overrideMouth==="blend"?this.outputWeight:0}get outputWeight(){return this.isBinary?this.weight>.5?1:0:this.weight}addBind(r){this._binds.push(r)}deleteBind(r){let e=this._binds.indexOf(r);e>=0&&this._binds.splice(e,1)}applyWeight(r){var e;let t=this.outputWeight;t*=(e=r?.multiplier)!=null?e:1,this.isBinary&&t<1&&(t=0),this._binds.forEach(i=>i.applyWeight(t))}clearAppliedWeight(){this._binds.forEach(r=>r.clearAppliedWeight())}};function rM(r,e,t){var i,n;let s=r.parser.json,a=(i=s.nodes)==null?void 0:i[e];if(a==null)return console.warn(`extractPrimitivesInternal: Attempt to use nodes[${e}] of glTF but the node doesn't exist`),null;let o=a.mesh;if(o==null)return null;let l=(n=s.meshes)==null?void 0:n[o];if(l==null)return console.warn(`extractPrimitivesInternal: Attempt to use meshes[${o}] of glTF but the mesh doesn't exist`),null;let c=l.primitives.length,h=[];return t.traverse(u=>{h.length<c&&u.isMesh&&h.push(u)}),h}function Kf(r,e){return nn(this,null,function*(){let t=yield r.parser.getDependency("node",e);return rM(r,e,t)})}var zl={Aa:"aa",Ih:"ih",Ou:"ou",Ee:"ee",Oh:"oh",Blink:"blink",Happy:"happy",Angry:"angry",Sad:"sad",Relaxed:"relaxed",LookUp:"lookUp",Surprised:"surprised",LookDown:"lookDown",LookLeft:"lookLeft",LookRight:"lookRight",BlinkLeft:"blinkLeft",BlinkRight:"blinkRight",Neutral:"neutral"};function sM(r){return Math.max(Math.min(r,1),0)}var Jf=class dg{constructor(){this.blinkExpressionNames=["blink","blinkLeft","blinkRight"],this.lookAtExpressionNames=["lookLeft","lookRight","lookUp","lookDown"],this.mouthExpressionNames=["aa","ee","ih","oh","ou"],this._expressions=[],this._expressionMap={}}get expressions(){return this._expressions.concat()}get expressionMap(){return Object.assign({},this._expressionMap)}get presetExpressionMap(){let e={},t=new Set(Object.values(zl));return Object.entries(this._expressionMap).forEach(([i,n])=>{t.has(i)&&(e[i]=n)}),e}get customExpressionMap(){let e={},t=new Set(Object.values(zl));return Object.entries(this._expressionMap).forEach(([i,n])=>{t.has(i)||(e[i]=n)}),e}copy(e){return this._expressions.concat().forEach(t=>{this.unregisterExpression(t)}),e._expressions.forEach(t=>{this.registerExpression(t)}),this.blinkExpressionNames=e.blinkExpressionNames.concat(),this.lookAtExpressionNames=e.lookAtExpressionNames.concat(),this.mouthExpressionNames=e.mouthExpressionNames.concat(),this}clone(){return new dg().copy(this)}getExpression(e){var t;return(t=this._expressionMap[e])!=null?t:null}registerExpression(e){this._expressions.push(e),this._expressionMap[e.expressionName]=e}unregisterExpression(e){let t=this._expressions.indexOf(e);t===-1&&console.warn("VRMExpressionManager: The specified expressions is not registered"),this._expressions.splice(t,1),delete this._expressionMap[e.expressionName]}getValue(e){var t;let i=this.getExpression(e);return(t=i?.weight)!=null?t:null}setValue(e,t){let i=this.getExpression(e);i&&(i.weight=sM(t))}resetValues(){this._expressions.forEach(e=>{e.weight=0})}getExpressionTrackName(e){let t=this.getExpression(e);return t?`${t.name}.weight`:null}update(){let e=this._calculateWeightMultipliers();this._expressions.forEach(t=>{t.clearAppliedWeight()}),this._expressions.forEach(t=>{let i=1,n=t.expressionName;this.blinkExpressionNames.indexOf(n)!==-1&&(i*=e.blink),this.lookAtExpressionNames.indexOf(n)!==-1&&(i*=e.lookAt),this.mouthExpressionNames.indexOf(n)!==-1&&(i*=e.mouth),t.applyWeight({multiplier:i})})}_calculateWeightMultipliers(){let e=1,t=1,i=1;return this._expressions.forEach(n=>{e-=n.overrideBlinkAmount,t-=n.overrideLookAtAmount,i-=n.overrideMouthAmount}),e=Math.max(0,e),t=Math.max(0,t),i=Math.max(0,i),{blink:e,lookAt:t,mouth:i}}},Wa={Color:"color",EmissionColor:"emissionColor",ShadeColor:"shadeColor",MatcapColor:"matcapColor",RimColor:"rimColor",OutlineColor:"outlineColor"},aM={_Color:Wa.Color,_EmissionColor:Wa.EmissionColor,_ShadeColor:Wa.ShadeColor,_RimColor:Wa.RimColor,_OutlineColor:Wa.OutlineColor},oM=new Ae,mg=class pg{constructor({material:e,type:t,targetValue:i,targetAlpha:n}){this.material=e,this.type=t,this.targetValue=i,this.targetAlpha=n??1;let s=this._initColorBindState(),a=this._initAlphaBindState();this._state={color:s,alpha:a}}applyWeight(e){let{color:t,alpha:i}=this._state;if(t!=null){let{propertyName:n,deltaValue:s}=t,a=this.material[n];a?.add(oM.copy(s).multiplyScalar(e))}if(i!=null){let{propertyName:n,deltaValue:s}=i;this.material[n]!=null&&(this.material[n]+=s*e)}}clearAppliedWeight(){let{color:e,alpha:t}=this._state;if(e!=null){let{propertyName:i,initialValue:n}=e,s=this.material[i];s?.copy(n)}if(t!=null){let{propertyName:i,initialValue:n}=t;this.material[i]!=null&&(this.material[i]=n)}}_initColorBindState(){var e,t,i;let{material:n,type:s,targetValue:a}=this,o=this._getPropertyNameMap(),l=(t=(e=o?.[s])==null?void 0:e[0])!=null?t:null;if(l==null)return console.warn(`Tried to add a material color bind to the material ${(i=n.name)!=null?i:"(no name)"}, the type ${s} but the material or the type is not supported.`),null;let c=n[l].clone(),h=new Ae(a.r-c.r,a.g-c.g,a.b-c.b);return{propertyName:l,initialValue:c,deltaValue:h}}_initAlphaBindState(){var e,t,i;let{material:n,type:s,targetAlpha:a}=this,o=this._getPropertyNameMap(),l=(t=(e=o?.[s])==null?void 0:e[1])!=null?t:null;if(l==null&&a!==1)return console.warn(`Tried to add a material alpha bind to the material ${(i=n.name)!=null?i:"(no name)"}, the type ${s} but the material or the type does not support alpha.`),null;if(l==null)return null;let c=n[l],h=a-c;return{propertyName:l,initialValue:c,deltaValue:h}}_getPropertyNameMap(){var e,t;return(t=(e=Object.entries(pg._propertyNameMapMap).find(([i])=>this.material[i]===!0))==null?void 0:e[1])!=null?t:null}};mg._propertyNameMapMap={isMeshStandardMaterial:{color:["color","opacity"],emissionColor:["emissive",null]},isMeshBasicMaterial:{color:["color","opacity"]},isMToonMaterial:{color:["color","opacity"],emissionColor:["emissive",null],outlineColor:["outlineColorFactor",null],matcapColor:["matcapFactor",null],rimColor:["parametricRimColorFactor",null],shadeColor:["shadeColorFactor",null]}};var Qf=mg,eg=class{constructor({primitives:r,index:e,weight:t}){this.primitives=r,this.index=e,this.weight=t}applyWeight(r){this.primitives.forEach(e=>{var t;((t=e.morphTargetInfluences)==null?void 0:t[this.index])!=null&&(e.morphTargetInfluences[this.index]+=this.weight*r)})}clearAppliedWeight(){this.primitives.forEach(r=>{var e;((e=r.morphTargetInfluences)==null?void 0:e[this.index])!=null&&(r.morphTargetInfluences[this.index]=0)})}},tg=new pe,fg=class gg{constructor({material:e,scale:t,offset:i}){var n,s;this.material=e,this.scale=t,this.offset=i;let a=(n=Object.entries(gg._propertyNamesMap).find(([o])=>e[o]===!0))==null?void 0:n[1];a==null?(console.warn(`Tried to add a texture transform bind to the material ${(s=e.name)!=null?s:"(no name)"} but the material is not supported.`),this._properties=[]):(this._properties=[],a.forEach(o=>{var l;let c=(l=e[o])==null?void 0:l.clone();if(!c)return null;e[o]=c;let h=c.offset.clone(),u=c.repeat.clone(),d=i.clone().sub(h),m=t.clone().sub(u);this._properties.push({name:o,initialOffset:h,deltaOffset:d,initialScale:u,deltaScale:m})}))}applyWeight(e){this._properties.forEach(t=>{let i=this.material[t.name];i!==void 0&&(i.offset.add(tg.copy(t.deltaOffset).multiplyScalar(e)),i.repeat.add(tg.copy(t.deltaScale).multiplyScalar(e)))})}clearAppliedWeight(){this._properties.forEach(e=>{let t=this.material[e.name];t!==void 0&&(t.offset.copy(e.initialOffset),t.repeat.copy(e.initialScale))})}};fg._propertyNamesMap={isMeshStandardMaterial:["map","emissiveMap","bumpMap","normalMap","displacementMap","roughnessMap","metalnessMap","alphaMap"],isMeshBasicMaterial:["map","specularMap","alphaMap"],isMToonMaterial:["map","normalMap","emissiveMap","shadeMultiplyTexture","rimMultiplyTexture","outlineWidthMultiplyTexture","uvAnimationMaskTexture"]};var ig=fg,lM=new Set(["1.0","1.0-beta"]),cM=class _g{get name(){return"VRMExpressionLoaderPlugin"}constructor(e){this.parser=e}afterRoot(e){return nn(this,null,function*(){e.userData.vrmExpressionManager=yield this._import(e)})}_import(e){return nn(this,null,function*(){let t=yield this._v1Import(e);return t||(yield this._v0Import(e))||null})}_v1Import(e){return nn(this,null,function*(){var t,i;let n=this.parser.json;if(((t=n.extensionsUsed)==null?void 0:t.indexOf("VRMC_vrm"))===-1)return null;let s=(i=n.extensions)==null?void 0:i.VRMC_vrm;if(!s)return null;let a=s.specVersion;if(!lM.has(a))return console.warn(`VRMExpressionLoaderPlugin: Unknown VRMC_vrm specVersion "${a}"`),null;let o=s.expressions;if(!o)return null;let l=new Set(Object.values(zl)),c=new Map;o.preset!=null&&Object.entries(o.preset).forEach(([u,d])=>{if(d!=null){if(!l.has(u)){console.warn(`VRMExpressionLoaderPlugin: Unknown preset name "${u}" detected. Ignoring the expression`);return}c.set(u,d)}}),o.custom!=null&&Object.entries(o.custom).forEach(([u,d])=>{if(l.has(u)){console.warn(`VRMExpressionLoaderPlugin: Custom expression cannot have preset name "${u}". Ignoring the expression`);return}c.set(u,d)});let h=new Jf;return yield Promise.all(Array.from(c.entries()).map(u=>nn(this,[u],function*([d,m]){var f,v,g,y,x,b,S;let P=new $f(d);if(e.scene.add(P),P.isBinary=(f=m.isBinary)!=null?f:!1,P.overrideBlink=(v=m.overrideBlink)!=null?v:"none",P.overrideLookAt=(g=m.overrideLookAt)!=null?g:"none",P.overrideMouth=(y=m.overrideMouth)!=null?y:"none",(x=m.morphTargetBinds)==null||x.forEach(C=>nn(this,null,function*(){var O;if(C.node===void 0||C.index===void 0)return;let F=yield Kf(e,C.node),E=C.index;if(!F.every(R=>Array.isArray(R.morphTargetInfluences)&&E<R.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${m.name} attempts to index morph #${E} but not found.`);return}P.addBind(new eg({primitives:F,index:E,weight:(O=C.weight)!=null?O:1}))})),m.materialColorBinds||m.textureTransformBinds){let C=[];e.scene.traverse(O=>{let F=O.material;F&&(Array.isArray(F)?C.push(...F):C.push(F))}),(b=m.materialColorBinds)==null||b.forEach(O=>nn(this,null,function*(){C.filter(F=>{var E;let R=(E=this.parser.associations.get(F))==null?void 0:E.materials;return O.material===R}).forEach(F=>{P.addBind(new Qf({material:F,type:O.type,targetValue:new Ae().fromArray(O.targetValue),targetAlpha:O.targetValue[3]}))})})),(S=m.textureTransformBinds)==null||S.forEach(O=>nn(this,null,function*(){C.filter(F=>{var E;let R=(E=this.parser.associations.get(F))==null?void 0:E.materials;return O.material===R}).forEach(F=>{var E,R;P.addBind(new ig({material:F,offset:new pe().fromArray((E=O.offset)!=null?E:[0,0]),scale:new pe().fromArray((R=O.scale)!=null?R:[1,1])}))})}))}h.registerExpression(P)}))),h})}_v0Import(e){return nn(this,null,function*(){var t;let i=this.parser.json,n=(t=i.extensions)==null?void 0:t.VRM;if(!n)return null;let s=n.blendShapeMaster;if(!s)return null;let a=new Jf,o=s.blendShapeGroups;if(!o)return a;let l=new Set;return yield Promise.all(o.map(c=>nn(this,null,function*(){var h;let u=c.presetName,d=u!=null&&_g.v0v1PresetNameMap[u]||null,m=d??c.name;if(m==null){console.warn("VRMExpressionLoaderPlugin: One of custom expressions has no name. Ignoring the expression");return}if(l.has(m)){console.warn(`VRMExpressionLoaderPlugin: An expression preset ${u} has duplicated entries. Ignoring the expression`);return}l.add(m);let f=new $f(m);e.scene.add(f),f.isBinary=(h=c.isBinary)!=null?h:!1,c.binds&&c.binds.forEach(g=>nn(this,null,function*(){var y;if(g.mesh===void 0||g.index===void 0)return;let x=[];if((y=i.nodes)==null||y.forEach((S,P)=>{S.mesh===g.mesh&&x.push(P)}),x.length===0){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to bind a morph target to the mesh #${g.mesh} but the mesh is not found or not used in the scene. Ignoring the bind.`);return}let b=g.index;yield Promise.all(x.map(S=>nn(this,null,function*(){var P;let C=yield Kf(e,S);if(!C.every(O=>Array.isArray(O.morphTargetInfluences)&&b<O.morphTargetInfluences.length)){console.warn(`VRMExpressionLoaderPlugin: ${c.name} attempts to index ${b}th morph but not found.`);return}f.addBind(new eg({primitives:C,index:b,weight:.01*((P=g.weight)!=null?P:100)}))})))}));let v=c.materialValues;v&&v.length!==0&&v.forEach(g=>{if(g.materialName===void 0||g.propertyName===void 0||g.targetValue===void 0)return;let y=[];e.scene.traverse(b=>{if(b.material){let S=b.material;Array.isArray(S)?y.push(...S.filter(P=>(P.name===g.materialName||P.name===g.materialName+" (Outline)")&&y.indexOf(P)===-1)):S.name===g.materialName&&y.indexOf(S)===-1&&y.push(S)}});let x=g.propertyName;y.forEach(b=>{if(x==="_MainTex_ST"){let P=new pe(g.targetValue[0],g.targetValue[1]),C=new pe(g.targetValue[2],g.targetValue[3]);C.y=1-C.y-P.y,f.addBind(new ig({material:b,scale:P,offset:C}));return}let S=aM[x];if(S){f.addBind(new Qf({material:b,type:S,targetValue:new Ae().fromArray(g.targetValue),targetAlpha:g.targetValue[3]}));return}console.warn(x+" is not supported")})}),a.registerExpression(f)}))),a})}};cM.v0v1PresetNameMap={a:"aa",e:"ee",i:"ih",o:"oh",u:"ou",blink:"blink",joy:"happy",angry:"angry",sorrow:"sad",fun:"relaxed",lookup:"lookUp",lookdown:"lookDown",lookleft:"lookLeft",lookright:"lookRight",blink_l:"blinkLeft",blink_r:"blinkRight",neutral:"neutral"};var vg=class Gs{constructor(e,t){this._firstPersonOnlyLayer=Gs.DEFAULT_FIRSTPERSON_ONLY_LAYER,this._thirdPersonOnlyLayer=Gs.DEFAULT_THIRDPERSON_ONLY_LAYER,this._initializedLayers=!1,this.humanoid=e,this.meshAnnotations=t}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMFirstPerson: humanoid must be same in order to copy");return this.meshAnnotations=e.meshAnnotations.map(t=>({meshes:t.meshes.concat(),type:t.type})),this}clone(){return new Gs(this.humanoid,this.meshAnnotations).copy(this)}get firstPersonOnlyLayer(){return this._firstPersonOnlyLayer}get thirdPersonOnlyLayer(){return this._thirdPersonOnlyLayer}setup({firstPersonOnlyLayer:e=Gs.DEFAULT_FIRSTPERSON_ONLY_LAYER,thirdPersonOnlyLayer:t=Gs.DEFAULT_THIRDPERSON_ONLY_LAYER}={}){this._initializedLayers||(this._firstPersonOnlyLayer=e,this._thirdPersonOnlyLayer=t,this.meshAnnotations.forEach(i=>{i.meshes.forEach(n=>{i.type==="firstPersonOnly"?(n.layers.set(this._firstPersonOnlyLayer),n.traverse(s=>s.layers.set(this._firstPersonOnlyLayer))):i.type==="thirdPersonOnly"?(n.layers.set(this._thirdPersonOnlyLayer),n.traverse(s=>s.layers.set(this._thirdPersonOnlyLayer))):i.type==="auto"&&this._createHeadlessModel(n)})}),this._initializedLayers=!0)}_excludeTriangles(e,t,i,n){let s=0;if(t!=null&&t.length>0)for(let a=0;a<e.length;a+=3){let o=e[a],l=e[a+1],c=e[a+2],h=t[o],u=i[o];if(h[0]>0&&n.includes(u[0])||h[1]>0&&n.includes(u[1])||h[2]>0&&n.includes(u[2])||h[3]>0&&n.includes(u[3]))continue;let d=t[l],m=i[l];if(d[0]>0&&n.includes(m[0])||d[1]>0&&n.includes(m[1])||d[2]>0&&n.includes(m[2])||d[3]>0&&n.includes(m[3]))continue;let f=t[c],v=i[c];f[0]>0&&n.includes(v[0])||f[1]>0&&n.includes(v[1])||f[2]>0&&n.includes(v[2])||f[3]>0&&n.includes(v[3])||(e[s++]=o,e[s++]=l,e[s++]=c)}return s}_createErasedMesh(e,t){let i=new pr(e.geometry.clone(),e.material);i.name=`${e.name}(erase)`,i.frustumCulled=e.frustumCulled,i.layers.set(this._firstPersonOnlyLayer);let n=i.geometry,s=n.getAttribute("skinIndex"),a=s instanceof yr?[]:s.array,o=[];for(let v=0;v<a.length;v+=4)o.push([a[v],a[v+1],a[v+2],a[v+3]]);let l=n.getAttribute("skinWeight"),c=l instanceof yr?[]:l.array,h=[];for(let v=0;v<c.length;v+=4)h.push([c[v],c[v+1],c[v+2],c[v+3]]);let u=n.getIndex();if(!u)throw new Error("The geometry doesn't have an index buffer");let d=Array.from(u.array),m=this._excludeTriangles(d,h,o,t),f=[];for(let v=0;v<m;v++)f[v]=d[v];return n.setIndex(f),e.onBeforeRender&&(i.onBeforeRender=e.onBeforeRender),i.bind(new Zi(e.skeleton.bones,e.skeleton.boneInverses),new Pe),i}_createHeadlessModelForSkinnedMesh(e,t){let i=[];if(t.skeleton.bones.forEach((s,a)=>{this._isEraseTarget(s)&&i.push(a)}),!i.length){t.layers.enable(this._thirdPersonOnlyLayer),t.layers.enable(this._firstPersonOnlyLayer);return}t.layers.set(this._thirdPersonOnlyLayer);let n=this._createErasedMesh(t,i);e.add(n)}_createHeadlessModel(e){if(e.type==="Group")if(e.layers.set(this._thirdPersonOnlyLayer),this._isEraseTarget(e))e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer));else{let t=new dt;t.name=`_headless_${e.name}`,t.layers.set(this._firstPersonOnlyLayer),e.parent.add(t),e.children.filter(i=>i.type==="SkinnedMesh").forEach(i=>{let n=i;this._createHeadlessModelForSkinnedMesh(t,n)})}else if(e.type==="SkinnedMesh"){let t=e;this._createHeadlessModelForSkinnedMesh(e.parent,t)}else this._isEraseTarget(e)&&(e.layers.set(this._thirdPersonOnlyLayer),e.traverse(t=>t.layers.set(this._thirdPersonOnlyLayer)))}_isEraseTarget(e){return e===this.humanoid.getRawBoneNode("head")?!0:e.parent?this._isEraseTarget(e.parent):!1}};vg.DEFAULT_FIRSTPERSON_ONLY_LAYER=9;vg.DEFAULT_THIRDPERSON_ONLY_LAYER=10;var DS=new T,FS=new T,BS=new Me,ng={hips:null,spine:"hips",chest:"spine",upperChest:"chest",neck:"upperChest",head:"neck",leftEye:"head",rightEye:"head",jaw:"head",leftUpperLeg:"hips",leftLowerLeg:"leftUpperLeg",leftFoot:"leftLowerLeg",leftToes:"leftFoot",rightUpperLeg:"hips",rightLowerLeg:"rightUpperLeg",rightFoot:"rightLowerLeg",rightToes:"rightFoot",leftShoulder:"upperChest",leftUpperArm:"leftShoulder",leftLowerArm:"leftUpperArm",leftHand:"leftLowerArm",rightShoulder:"upperChest",rightUpperArm:"rightShoulder",rightLowerArm:"rightUpperArm",rightHand:"rightLowerArm",leftThumbMetacarpal:"leftHand",leftThumbProximal:"leftThumbMetacarpal",leftThumbDistal:"leftThumbProximal",leftIndexProximal:"leftHand",leftIndexIntermediate:"leftIndexProximal",leftIndexDistal:"leftIndexIntermediate",leftMiddleProximal:"leftHand",leftMiddleIntermediate:"leftMiddleProximal",leftMiddleDistal:"leftMiddleIntermediate",leftRingProximal:"leftHand",leftRingIntermediate:"leftRingProximal",leftRingDistal:"leftRingIntermediate",leftLittleProximal:"leftHand",leftLittleIntermediate:"leftLittleProximal",leftLittleDistal:"leftLittleIntermediate",rightThumbMetacarpal:"rightHand",rightThumbProximal:"rightThumbMetacarpal",rightThumbDistal:"rightThumbProximal",rightIndexProximal:"rightHand",rightIndexIntermediate:"rightIndexProximal",rightIndexDistal:"rightIndexIntermediate",rightMiddleProximal:"rightHand",rightMiddleIntermediate:"rightMiddleProximal",rightMiddleDistal:"rightMiddleIntermediate",rightRingProximal:"rightHand",rightRingIntermediate:"rightRingProximal",rightRingDistal:"rightRingIntermediate",rightLittleProximal:"rightHand",rightLittleIntermediate:"rightLittleProximal",rightLittleDistal:"rightLittleIntermediate"};function hM(r){return r.invert?r.invert():r.inverse(),r}var VS=new T,zS=new Me,HS=new T,GS=new Me,WS=new T,jS=new Me,XS=new Me,qS=new T,YS=new T,rg=Math.sqrt(2)/2,ZS=new Me(0,0,-rg,rg),$S=new T(0,1,0),uM=new T,dM=new T;function Ed(r,e){return r.matrixWorld.decompose(uM,e,dM),e}function Vl(r){return[Math.atan2(-r.z,r.x),Math.atan2(r.y,Math.sqrt(r.x*r.x+r.z*r.z))]}function sg(r){let e=Math.round(r/2/Math.PI);return r-2*Math.PI*e}var ag=new T(0,0,1),mM=new T,pM=new T,fM=new T,gM=new Me,bd=new Me,og=new Me,_M=new Me,Sd=new Ut,yg=class xg{constructor(e,t){this.offsetFromHeadBone=new T,this.autoUpdate=!0,this.faceFront=new T(0,0,1),this.humanoid=e,this.applier=t,this._yaw=0,this._pitch=0,this._needsUpdate=!0,this._restHeadWorldQuaternion=this.getLookAtWorldQuaternion(new Me)}get yaw(){return this._yaw}set yaw(e){this._yaw=e,this._needsUpdate=!0}get pitch(){return this._pitch}set pitch(e){this._pitch=e,this._needsUpdate=!0}get euler(){return console.warn("VRMLookAt: euler is deprecated. use getEuler() instead."),this.getEuler(new Ut)}getEuler(e){return e.set(We.DEG2RAD*this._pitch,We.DEG2RAD*this._yaw,0,"YXZ")}copy(e){if(this.humanoid!==e.humanoid)throw new Error("VRMLookAt: humanoid must be same in order to copy");return this.offsetFromHeadBone.copy(e.offsetFromHeadBone),this.applier=e.applier,this.autoUpdate=e.autoUpdate,this.target=e.target,this.faceFront.copy(e.faceFront),this}clone(){return new xg(this.humanoid,this.applier).copy(this)}reset(){this._yaw=0,this._pitch=0,this._needsUpdate=!0}getLookAtWorldPosition(e){let t=this.humanoid.getRawBoneNode("head");return e.copy(this.offsetFromHeadBone).applyMatrix4(t.matrixWorld)}getLookAtWorldQuaternion(e){let t=this.humanoid.getRawBoneNode("head");return Ed(t,e)}getFaceFrontQuaternion(e){if(this.faceFront.distanceToSquared(ag)<.01)return e.copy(this._restHeadWorldQuaternion).invert();let[t,i]=Vl(this.faceFront);return Sd.set(0,.5*Math.PI+t,i,"YZX"),e.setFromEuler(Sd).premultiply(_M.copy(this._restHeadWorldQuaternion).invert())}getLookAtWorldDirection(e){return this.getLookAtWorldQuaternion(bd),this.getFaceFrontQuaternion(og),e.copy(ag).applyQuaternion(bd).applyQuaternion(og).applyEuler(this.getEuler(Sd))}lookAt(e){let t=gM.copy(this._restHeadWorldQuaternion).multiply(hM(this.getLookAtWorldQuaternion(bd))),i=this.getLookAtWorldPosition(pM),n=fM.copy(e).sub(i).applyQuaternion(t).normalize(),[s,a]=Vl(this.faceFront),[o,l]=Vl(n),c=sg(o-s),h=sg(a-l);this._yaw=We.RAD2DEG*c,this._pitch=We.RAD2DEG*h,this._needsUpdate=!0}update(e){this.target!=null&&this.autoUpdate&&this.lookAt(this.target.getWorldPosition(mM)),this._needsUpdate&&(this._needsUpdate=!1,this.applier.applyYawPitch(this._yaw,this._pitch))}};yg.EULER_ORDER="YXZ";var vM=yg,yM=new T(0,0,1),Cn=new Me,Hs=new Me,tn=new Ut(0,0,0,"YXZ"),xM=class{constructor(r,e,t,i,n){this.humanoid=r,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=n,this.faceFront=new T(0,0,1),this._restQuatLeftEye=new Me,this._restQuatRightEye=new Me,this._restLeftEyeParentWorldQuat=new Me,this._restRightEyeParentWorldQuat=new Me;let s=this.humanoid.getRawBoneNode("leftEye"),a=this.humanoid.getRawBoneNode("rightEye");s&&(this._restQuatLeftEye.copy(s.quaternion),Ed(s.parent,this._restLeftEyeParentWorldQuat)),a&&(this._restQuatRightEye.copy(a.quaternion),Ed(a.parent,this._restRightEyeParentWorldQuat))}applyYawPitch(r,e){let t=this.humanoid.getRawBoneNode("leftEye"),i=this.humanoid.getRawBoneNode("rightEye"),n=this.humanoid.getNormalizedBoneNode("leftEye"),s=this.humanoid.getNormalizedBoneNode("rightEye");t&&(e<0?tn.x=-We.DEG2RAD*this.rangeMapVerticalDown.map(-e):tn.x=We.DEG2RAD*this.rangeMapVerticalUp.map(e),r<0?tn.y=-We.DEG2RAD*this.rangeMapHorizontalInner.map(-r):tn.y=We.DEG2RAD*this.rangeMapHorizontalOuter.map(r),Cn.setFromEuler(tn),this._getWorldFaceFrontQuat(Hs),n.quaternion.copy(Hs).multiply(Cn).multiply(Hs.invert()),Cn.copy(this._restLeftEyeParentWorldQuat),t.quaternion.copy(n.quaternion).multiply(Cn).premultiply(Cn.invert()).multiply(this._restQuatLeftEye)),i&&(e<0?tn.x=-We.DEG2RAD*this.rangeMapVerticalDown.map(-e):tn.x=We.DEG2RAD*this.rangeMapVerticalUp.map(e),r<0?tn.y=-We.DEG2RAD*this.rangeMapHorizontalOuter.map(-r):tn.y=We.DEG2RAD*this.rangeMapHorizontalInner.map(r),Cn.setFromEuler(tn),this._getWorldFaceFrontQuat(Hs),s.quaternion.copy(Hs).multiply(Cn).multiply(Hs.invert()),Cn.copy(this._restRightEyeParentWorldQuat),i.quaternion.copy(s.quaternion).multiply(Cn).premultiply(Cn.invert()).multiply(this._restQuatRightEye))}lookAt(r){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=We.RAD2DEG*r.y,t=We.RAD2DEG*r.x;this.applyYawPitch(e,t)}_getWorldFaceFrontQuat(r){if(this.faceFront.distanceToSquared(yM)<.01)return r.identity();let[e,t]=Vl(this.faceFront);return tn.set(0,.5*Math.PI+e,t,"YZX"),r.setFromEuler(tn)}};xM.type="bone";var MM=class{constructor(r,e,t,i,n){this.expressions=r,this.rangeMapHorizontalInner=e,this.rangeMapHorizontalOuter=t,this.rangeMapVerticalDown=i,this.rangeMapVerticalUp=n}applyYawPitch(r,e){e<0?(this.expressions.setValue("lookDown",0),this.expressions.setValue("lookUp",this.rangeMapVerticalUp.map(-e))):(this.expressions.setValue("lookUp",0),this.expressions.setValue("lookDown",this.rangeMapVerticalDown.map(e))),r<0?(this.expressions.setValue("lookLeft",0),this.expressions.setValue("lookRight",this.rangeMapHorizontalOuter.map(-r))):(this.expressions.setValue("lookRight",0),this.expressions.setValue("lookLeft",this.rangeMapHorizontalOuter.map(r)))}lookAt(r){console.warn("VRMLookAtBoneApplier: lookAt() is deprecated. use apply() instead.");let e=We.RAD2DEG*r.y,t=We.RAD2DEG*r.x;this.applyYawPitch(e,t)}};MM.type="expression";var lg=180/Math.PI,wd=new Ut,cg=class extends Mt{constructor(r){super(),this.vrmLookAt=r,this.type="VRMLookAtQuaternionProxy";let e=this.rotation._onChangeCallback;this.rotation._onChange(()=>{e(),this._applyToLookAt()});let t=this.quaternion._onChangeCallback;this.quaternion._onChange(()=>{t(),this._applyToLookAt()})}_applyToLookAt(){wd.setFromQuaternion(this.quaternion,vM.EULER_ORDER),this.vrmLookAt.yaw=lg*wd.y,this.vrmLookAt.pitch=lg*wd.x}};function bM(r,e,t){var i,n;let s=new Map,a=new Map;for(let[o,l]of r.humanoidTracks.rotation.entries()){let c=(i=e.getNormalizedBoneNode(o))==null?void 0:i.name;if(c!=null){let h=new Bi(`${c}.quaternion`,l.times,l.values.map((u,d)=>t==="0"&&d%2===0?-u:u));a.set(o,h)}}for(let[o,l]of r.humanoidTracks.translation.entries()){let c=(n=e.getNormalizedBoneNode(o))==null?void 0:n.name;if(c!=null){let h=r.restHipsPosition.y,u=e.normalizedRestPose.hips.position[1]/h,d=l.clone();d.values=d.values.map((m,f)=>(t==="0"&&f%3!==1?-m:m)*u),d.name=`${c}.position`,s.set(o,d)}}return{translation:s,rotation:a}}function SM(r,e){let t=new Map,i=new Map;for(let[n,s]of r.expressionTracks.preset.entries()){let a=e.getExpressionTrackName(n);if(a!=null){let o=s.clone();o.name=a,t.set(n,o)}}for(let[n,s]of r.expressionTracks.custom.entries()){let a=e.getExpressionTrackName(n);if(a!=null){let o=s.clone();o.name=a,i.set(n,o)}}return{preset:t,custom:i}}function wM(r,e){if(r.lookAtTrack==null)return null;let t=r.lookAtTrack.clone();return t.name=e,t}function Xa(r,e){let t=[],i=bM(r,e.humanoid,e.meta.metaVersion);if(t.push(...i.translation.values()),t.push(...i.rotation.values()),e.expressionManager!=null){let n=SM(r,e.expressionManager);t.push(...n.preset.values()),t.push(...n.custom.values())}if(e.lookAt!=null){let n=e.scene.children.find(a=>a instanceof cg);n==null?(console.warn("createVRMAnimationClip: VRMLookAtQuaternionProxy is not found. Creating a new one automatically. To suppress this warning, create a VRMLookAtQuaternionProxy manually"),n=new cg(e.lookAt),n.name="VRMLookAtQuaternionProxy",e.scene.add(n)):n.name===""&&(console.warn("createVRMAnimationClip: VRMLookAtQuaternionProxy is found but its name is not set. Setting the name automatically. To suppress this warning, set the name manually"),n.name="VRMLookAtQuaternionProxy");let s=wM(r,`${n.name}.quaternion`);s!=null&&t.push(s)}return new _r("Clip",r.duration,t)}var TM=class{constructor(){this.duration=0,this.restHipsPosition=new T,this.humanoidTracks={translation:new Map,rotation:new Map},this.expressionTracks={preset:new Map,custom:new Map},this.lookAtTrack=null}};function hg(r,e){let t=r.length,i=[],n=[],s=0;for(let a=0;a<t;a++){let o=r[a];s<=0&&(s=e,n=[],i.push(n)),n.push(o),s--}return i}var EM=new Pe,ja=new T,Td=new Me,ug=new Me,AM=new Me,RM=new Set(["1.0","1.0-draft"]),CM=new Set(Object.values(zl)),Hl=class{constructor(r){this.parser=r}get name(){return"VRMC_vrm_animation"}afterRoot(r){return Zf(this,null,function*(){var e,t,i;let n=r.parser.json,s=n.extensionsUsed;if(s==null||s.indexOf(this.name)==-1)return;let a=(e=n.extensions)==null?void 0:e[this.name];if(a==null)return;let o=a.specVersion;if(o==null)console.warn("VRMAnimationLoaderPlugin: specVersion of the VRMA is not defined. Consider updating the animation file. Assuming the spec version is 1.0.");else{if(!RM.has(o)){console.warn(`VRMAnimationLoaderPlugin: Unknown VRMC_vrm_animation spec version: ${o}`);return}o==="1.0-draft"&&console.warn("VRMAnimationLoaderPlugin: Using a draft spec version: 1.0-draft. Some behaviors may be different. Consider updating the animation file.")}let l=this._createNodeMap(a),c=yield this._createBoneWorldMatrixMap(r,a),h=(i=(t=a.humanoid)==null?void 0:t.humanBones.hips)==null?void 0:i.node,u=h!=null?yield r.parser.getDependency("node",h):null,d=new T;u?.getWorldPosition(d),d.y<.001&&console.warn("VRMAnimationLoaderPlugin: The loaded VRM Animation might violate the VRM T-pose (The y component of the rest hips position is approximately zero or below.)");let m=r.animations.map((f,v)=>{let g=n.animations[v],y=this._parseAnimation(f,g,l,c);return y.restHipsPosition=d,y});r.userData.vrmAnimations=m})}_createNodeMap(r){var e,t,i,n,s;let a=new Map,o=new Map,l=(e=r.humanoid)==null?void 0:e.humanBones;l&&Object.entries(l).forEach(([d,m])=>{let f=m?.node;f!=null&&a.set(f,d)});let c=(t=r.expressions)==null?void 0:t.preset;c&&Object.entries(c).forEach(([d,m])=>{let f=m?.node;f!=null&&o.set(f,d)});let h=(i=r.expressions)==null?void 0:i.custom;h&&Object.entries(h).forEach(([d,m])=>{let{node:f}=m;o.set(f,d)});let u=(s=(n=r.lookAt)==null?void 0:n.node)!=null?s:null;return{humanoidIndexToName:a,expressionsIndexToName:o,lookAtIndex:u}}_createBoneWorldMatrixMap(r,e){return Zf(this,null,function*(){var t,i;r.scene.updateWorldMatrix(!1,!0);let n=yield r.parser.getDependencies("node"),s=new Map;if(e.humanoid==null)return s;for(let[a,o]of Object.entries(e.humanoid.humanBones)){let l=o?.node;if(l!=null){let c=n[l];s.set(a,c.matrixWorld),a==="hips"&&s.set("hipsParent",(i=(t=c.parent)==null?void 0:t.matrixWorld)!=null?i:EM)}}return s})}_parseAnimation(r,e,t,i){let n=r.tracks,s=e.channels,a=new TM;return a.duration=r.duration,s.forEach((o,l)=>{let{node:c,path:h}=o.target,u=n[l];if(c==null)return;let d=t.humanoidIndexToName.get(c);if(d!=null){let f=ng[d];for(;f!=null&&i.get(f)==null;)f=ng[f];if(f==null&&(f="hipsParent"),h==="translation")if(d!=="hips")console.warn(`The loading animation contains a translation track for ${d}, which is not permitted in the VRMC_vrm_animation spec. ignoring the track`);else{let v=i.get("hipsParent"),g=hg(u.values,3).flatMap(x=>ja.fromArray(x).applyMatrix4(v).toArray()),y=u.clone();y.values=new Float32Array(g),a.humanoidTracks.translation.set(d,y)}else if(h==="rotation"){let v=i.get(d),g=i.get(f);v.decompose(ja,Td,ja),Td.invert(),g.decompose(ja,ug,ja);let y=hg(u.values,4).flatMap(b=>AM.fromArray(b).premultiply(ug).multiply(Td).toArray()),x=u.clone();x.values=new Float32Array(y),a.humanoidTracks.rotation.set(d,x)}else throw new Error(`Invalid path "${h}"`);return}let m=t.expressionsIndexToName.get(c);if(m!=null){if(h==="translation"){let f=u.times,v=new Float32Array(u.values.length/3);for(let y=0;y<v.length;y++)v[y]=u.values[3*y];let g=new gn(`${m}.weight`,f,v);CM.has(m)?a.expressionTracks.preset.set(m,g):a.expressionTracks.custom.set(m,g)}else throw new Error(`Invalid path "${h}"`);return}if(c===t.lookAtIndex)if(h==="rotation")a.lookAtTrack=u;else throw new Error(`Invalid path "${h}"`)}),a}};var Gl={pair_khs_f_00:{label:"\u53CC\u4EBA\xB7\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u6B63\u5E38\u4F4D","\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u6B63\u5E38\u4F4D","khs_f_00","khs_m_00"],file_f:"models/vrm/actions/pair/khs_f_00__f.vrma",file_m:"models/vrm/actions/pair/khs_m_00__m.vrma"},pair_khs_f_n00:{label:"\u53CC\u4EBA\xB7\u5F00\u817F\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u5F00\u817F\u6B63\u5E38\u4F4D","\u5F00\u817F\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u958B\u811A\u6B63\u5E38\u4F4D","\u5F00\u817F\u6B63\u5E38\u4F4D","\u958B\u811A\u6B63\u5E38\u4F4D","khs_f_n00","khs_m_n00"],file_f:"models/vrm/actions/pair/khs_f_n00__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n00__m.vrma"},pair_khs_f_02:{label:"\u53CC\u4EBA\xB7\u540E\u5165\u4F4D",keywords:["\u53CC\u4EBA\u540E\u5165\u4F4D","\u540E\u5165\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5F8C\u80CC\u4F4D","\u540E\u5165\u4F4D","\u5F8C\u80CC\u4F4D","khs_f_02","khs_m_02"],file_f:"models/vrm/actions/pair/khs_f_02__f.vrma",file_m:"models/vrm/actions/pair/khs_m_02__m.vrma"},pair_khs_f_n02:{label:"\u53CC\u4EBA\xB7\u62C9\u624B\u540E\u5165\u4F4D",keywords:["\u53CC\u4EBA\u62C9\u624B\u540E\u5165\u4F4D","\u62C9\u624B\u540E\u5165\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u8155\u5F15\u3063\u5F35\u308A\u5F8C\u80CC\u4F4D","\u62C9\u624B\u540E\u5165\u4F4D","\u8155\u5F15\u3063\u5F35\u308A\u5F8C\u80CC\u4F4D","khs_f_n02","khs_m_n02"],file_f:"models/vrm/actions/pair/khs_f_n02__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n02__m.vrma"},pair_khs_f_n04:{label:"\u53CC\u4EBA\xB7\u9A91\u4E58\u4F4D",keywords:["\u53CC\u4EBA\u9A91\u4E58\u4F4D","\u9A91\u4E58\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u9A0E\u4E57\u4F4D","\u9A91\u4E58\u4F4D","\u9A0E\u4E57\u4F4D","khs_f_n04","khs_m_n04"],file_f:"models/vrm/actions/pair/khs_f_n04__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n04__m.vrma"},pair_khs_f_n06:{label:"\u53CC\u4EBA\xB7\u4FA7\u5367\u4F4D",keywords:["\u53CC\u4EBA\u4FA7\u5367\u4F4D","\u4FA7\u5367\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5074\u4F4D","\u4FA7\u5367\u4F4D","\u5074\u4F4D","khs_f_n06","khs_m_n06"],file_f:"models/vrm/actions/pair/khs_f_n06__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n06__m.vrma"},pair_khs_f_n07:{label:"\u53CC\u4EBA\xB7\u7AD9\u7ACB\u4F4D",keywords:["\u53CC\u4EBA\u7AD9\u7ACB\u4F4D","\u7AD9\u7ACB\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u7ACB\u4F4D","\u7AD9\u7ACB\u4F4D","\u7ACB\u4F4D","khs_f_n07","khs_m_n07"],file_f:"models/vrm/actions/pair/khs_f_n07__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n07__m.vrma"},pair_khs_f_n08:{label:"\u53CC\u4EBA\xB7\u7AD9\u62B1\u4F4D",keywords:["\u53CC\u4EBA\u7AD9\u62B1\u4F4D","\u7AD9\u62B1\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u99C5\u5F01","\u7AD9\u62B1\u4F4D","\u99C5\u5F01","khs_f_n08","khs_m_n08"],file_f:"models/vrm/actions/pair/khs_f_n08__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n08__m.vrma"},pair_khs_f_n09:{label:"\u53CC\u4EBA\xB7\u6905\u5B50\u9762\u5BF9\u9762",keywords:["\u53CC\u4EBA\u6905\u5B50\u9762\u5BF9\u9762","\u6905\u5B50\u9762\u5BF9\u9762\u53CC\u4EBA","\u53CC\u4EBA\u6905\u5B50\u5BFE\u9762","\u6905\u5B50\u9762\u5BF9\u9762","\u6905\u5B50\u5BFE\u9762","khs_f_n09","khs_m_n09"],file_f:"models/vrm/actions/pair/khs_f_n09__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n09__m.vrma"},pair_khs_f_n10:{label:"\u53CC\u4EBA\xB7\u6905\u5B50\u80CC\u5BF9\u9762",keywords:["\u53CC\u4EBA\u6905\u5B50\u80CC\u5BF9\u9762","\u6905\u5B50\u80CC\u5BF9\u9762\u53CC\u4EBA","\u53CC\u4EBA\u6905\u5B50\u80CC\u9762","\u6905\u5B50\u80CC\u5BF9\u9762","\u6905\u5B50\u80CC\u9762","khs_f_n10","khs_m_n10"],file_f:"models/vrm/actions/pair/khs_f_n10__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n10__m.vrma"},pair_khs_f_11:{label:"\u53CC\u4EBA\xB7\u6905\u5B50\u540E\u5165",keywords:["\u53CC\u4EBA\u6905\u5B50\u540E\u5165","\u6905\u5B50\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u6905\u5B50\u30D0\u30C3\u30AF","\u6905\u5B50\u540E\u5165","\u6905\u5B50\u30D0\u30C3\u30AF","khs_f_11","khs_m_11"],file_f:"models/vrm/actions/pair/khs_f_11__f.vrma",file_m:"models/vrm/actions/pair/khs_m_11__m.vrma"},pair_khs_f_n11:{label:"\u53CC\u4EBA\xB7\u62C9\u624B\u6905\u5B50\u540E\u5165",keywords:["\u53CC\u4EBA\u62C9\u624B\u6905\u5B50\u540E\u5165","\u62C9\u624B\u6905\u5B50\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u8155\u5F15\u3063\u5F35\u308A\u6905\u5B50\u30D0\u30C3\u30AF","\u62C9\u624B\u6905\u5B50\u540E\u5165","\u8155\u5F15\u3063\u5F35\u308A\u6905\u5B50\u30D0\u30C3\u30AF","khs_f_n11","khs_m_n11"],file_f:"models/vrm/actions/pair/khs_f_n11__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n11__m.vrma"},pair_khs_f_n13:{label:"\u53CC\u4EBA\xB7\u684C\u8FB9\u8EBA\u4F4D",keywords:["\u53CC\u4EBA\u684C\u8FB9\u8EBA\u4F4D","\u684C\u8FB9\u8EBA\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u673A\u5BDD\u4F4D","\u684C\u8FB9\u8EBA\u4F4D","\u673A\u5BDD\u4F4D","khs_f_n13","khs_m_n13"],file_f:"models/vrm/actions/pair/khs_f_n13__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n13__m.vrma"},pair_khs_f_14:{label:"\u53CC\u4EBA\xB7\u684C\u8FB9\u540E\u5165",keywords:["\u53CC\u4EBA\u684C\u8FB9\u540E\u5165","\u684C\u8FB9\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u673A\u30D0\u30C3\u30AF","\u684C\u8FB9\u540E\u5165","\u673A\u30D0\u30C3\u30AF","khs_f_14","khs_m_14"],file_f:"models/vrm/actions/pair/khs_f_14__f.vrma",file_m:"models/vrm/actions/pair/khs_m_14__m.vrma"},pair_khs_f_n14:{label:"\u53CC\u4EBA\xB7\u62C9\u624B\u684C\u8FB9\u540E\u5165",keywords:["\u53CC\u4EBA\u62C9\u624B\u684C\u8FB9\u540E\u5165","\u62C9\u624B\u684C\u8FB9\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u8155\u5F15\u3063\u5F35\u308A\u673A\u30D0\u30C3\u30AF","\u62C9\u624B\u684C\u8FB9\u540E\u5165","\u8155\u5F15\u3063\u5F35\u308A\u673A\u30D0\u30C3\u30AF","khs_f_n14","khs_m_n14"],file_f:"models/vrm/actions/pair/khs_f_n14__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n14__m.vrma"},pair_khs_f_n16:{label:"\u53CC\u4EBA\xB7\u684C\u8FB9\u4FA7\u4F4D",keywords:["\u53CC\u4EBA\u684C\u8FB9\u4FA7\u4F4D","\u684C\u8FB9\u4FA7\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u673A\u5074\u4F4D","\u684C\u8FB9\u4FA7\u4F4D","\u673A\u5074\u4F4D","khs_f_n16","khs_m_n16"],file_f:"models/vrm/actions/pair/khs_f_n16__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n16__m.vrma"},pair_khs_f_n17:{label:"\u53CC\u4EBA\xB7\u9760\u5899\u9762\u5BF9\u9762\u62AC\u817F",keywords:["\u53CC\u4EBA\u9760\u5899\u9762\u5BF9\u9762\u62AC\u817F","\u9760\u5899\u9762\u5BF9\u9762\u62AC\u817F\u53CC\u4EBA","\u53CC\u4EBA\u58C1\u5BFE\u9762\u7247\u8DB3\u4E0A\u3052","\u9760\u5899\u9762\u5BF9\u9762\u62AC\u817F","\u58C1\u5BFE\u9762\u7247\u8DB3\u4E0A\u3052","khs_f_n17","khs_m_n17"],file_f:"models/vrm/actions/pair/khs_f_n17__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n17__m.vrma"},pair_khs_f_18:{label:"\u53CC\u4EBA\xB7\u9760\u5899\u540E\u5165",keywords:["\u53CC\u4EBA\u9760\u5899\u540E\u5165","\u9760\u5899\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u58C1\u30D0\u30C3\u30AF","\u9760\u5899\u540E\u5165","\u58C1\u30D0\u30C3\u30AF","khs_f_18","khs_m_18"],file_f:"models/vrm/actions/pair/khs_f_18__f.vrma",file_m:"models/vrm/actions/pair/khs_m_18__m.vrma"},pair_khs_f_n18:{label:"\u53CC\u4EBA\xB7\u62AC\u817F\u9760\u5899\u540E\u5165",keywords:["\u53CC\u4EBA\u62AC\u817F\u9760\u5899\u540E\u5165","\u62AC\u817F\u9760\u5899\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u7247\u8DB3\u4E0A\u3052\u58C1\u30D0\u30C3\u30AF","\u62AC\u817F\u9760\u5899\u540E\u5165","\u7247\u8DB3\u4E0A\u3052\u58C1\u30D0\u30C3\u30AF","khs_f_n18","khs_m_n18"],file_f:"models/vrm/actions/pair/khs_f_n18__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n18__m.vrma"},pair_khs_f_n20:{label:"\u53CC\u4EBA\xB7\u6CF3\u6C60\u540E\u5165",keywords:["\u53CC\u4EBA\u6CF3\u6C60\u540E\u5165","\u6CF3\u6C60\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u30D7\u30FC\u30EB\u30D0\u30C3\u30AF","\u6CF3\u6C60\u540E\u5165","\u30D7\u30FC\u30EB\u30D0\u30C3\u30AF","khs_f_n20","khs_m_n20"],file_f:"models/vrm/actions/pair/khs_f_n20__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n20__m.vrma"},pair_khs_f_n21:{label:"\u53CC\u4EBA\xB7\u56F4\u680F\u540E\u5165",keywords:["\u53CC\u4EBA\u56F4\u680F\u540E\u5165","\u56F4\u680F\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u30D5\u30A7\u30F3\u30B9\u5F8C\u80CC\u4F4D","\u56F4\u680F\u540E\u5165","\u30D5\u30A7\u30F3\u30B9\u5F8C\u80CC\u4F4D","khs_f_n21","khs_m_n21"],file_f:"models/vrm/actions/pair/khs_f_n21__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n21__m.vrma"},pair_khs_f_n22:{label:"\u53CC\u4EBA\xB7\u6293\u56F4\u680F\u7AD9\u62B1",keywords:["\u53CC\u4EBA\u6293\u56F4\u680F\u7AD9\u62B1","\u6293\u56F4\u680F\u7AD9\u62B1\u53CC\u4EBA","\u53CC\u4EBA\u30D5\u30A7\u30F3\u30B9\u63B4\u307E\u308A\u99C5\u5F01","\u6293\u56F4\u680F\u7AD9\u62B1","\u30D5\u30A7\u30F3\u30B9\u63B4\u307E\u308A\u99C5\u5F01","khs_f_n22","khs_m_n22"],file_f:"models/vrm/actions/pair/khs_f_n22__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n22__m.vrma"},pair_khs_f_n23:{label:"\u53CC\u4EBA\xB7\u79CD\u4ED8\u538B\u5236",keywords:["\u53CC\u4EBA\u79CD\u4ED8\u538B\u5236","\u79CD\u4ED8\u538B\u5236\u53CC\u4EBA","\u53CC\u4EBA\u7A2E\u4ED8\u3051\u30D7\u30EC\u30B9","\u79CD\u4ED8\u538B\u5236","\u7A2E\u4ED8\u3051\u30D7\u30EC\u30B9","khs_f_n23","khs_m_n23"],file_f:"models/vrm/actions/pair/khs_f_n23__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n23__m.vrma"},pair_khs_f_n24:{label:"\u53CC\u4EBA\xB7M\u5B57\u5F00\u817F\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBAM\u5B57\u5F00\u817F\u6B63\u5E38\u4F4D","M\u5B57\u5F00\u817F\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u30DE\u30F3\u30B0\u30EA\u6B63\u5E38\u4F4D","M\u5B57\u5F00\u817F\u6B63\u5E38\u4F4D","\u30DE\u30F3\u30B0\u30EA\u6B63\u5E38\u4F4D","khs_f_n24","khs_m_n24"],file_f:"models/vrm/actions/pair/khs_f_n24__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n24__m.vrma"},pair_khs_f_n25:{label:"\u53CC\u4EBA\xB7\u7BB1\u5B50\u540E\u5165",keywords:["\u53CC\u4EBA\u7BB1\u5B50\u540E\u5165","\u7BB1\u5B50\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u7BB1\u30D0\u30C3\u30AF","\u7BB1\u5B50\u540E\u5165","\u7BB1\u30D0\u30C3\u30AF","khs_f_n25","khs_m_n25"],file_f:"models/vrm/actions/pair/khs_f_n25__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n25__m.vrma"},pair_khs_f_n26:{label:"\u53CC\u4EBA\xB7\u8DB4\u5367\u540E\u5165",keywords:["\u53CC\u4EBA\u8DB4\u5367\u540E\u5165","\u8DB4\u5367\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u5BDD\u30D0\u30C3\u30AF","\u8DB4\u5367\u540E\u5165","\u5BDD\u30D0\u30C3\u30AF","khs_f_n26","khs_m_n26"],file_f:"models/vrm/actions/pair/khs_f_n26__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n26__m.vrma"},pair_khs_f_n27:{label:"\u53CC\u4EBA\xB7\u6C99\u53D1\u9A91\u4E58\u4F4D",keywords:["\u53CC\u4EBA\u6C99\u53D1\u9A91\u4E58\u4F4D","\u6C99\u53D1\u9A91\u4E58\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u30BD\u30D5\u30A1\u9A0E\u4E57\u4F4D","\u6C99\u53D1\u9A91\u4E58\u4F4D","\u30BD\u30D5\u30A1\u9A0E\u4E57\u4F4D","khs_f_n27","khs_m_n27"],file_f:"models/vrm/actions/pair/khs_f_n27__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n27__m.vrma"},pair_khs_f_n28:{label:"\u53CC\u4EBA\xB7\u538B\u8D34\u540E\u5165",keywords:["\u53CC\u4EBA\u538B\u8D34\u540E\u5165","\u538B\u8D34\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u62BC\u3057\u4ED8\u3051\u30D0\u30C3\u30AF","\u538B\u8D34\u540E\u5165","\u62BC\u3057\u4ED8\u3051\u30D0\u30C3\u30AF","khs_f_n28","khs_m_n28"],file_f:"models/vrm/actions/pair/khs_f_n28__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n28__m.vrma"},pair_khs_f_n29:{label:"\u53CC\u4EBA\xB7\u6253\u6869\u6D3B\u585E",keywords:["\u53CC\u4EBA\u6253\u6869\u6D3B\u585E","\u6253\u6869\u6D3B\u585E\u53CC\u4EBA","\u53CC\u4EBA\u676D\u6253\u3061\u30D4\u30B9\u30C8\u30F3","\u6253\u6869\u6D3B\u585E","\u676D\u6253\u3061\u30D4\u30B9\u30C8\u30F3","khs_f_n29","khs_m_n29"],file_f:"models/vrm/actions/pair/khs_f_n29__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n29__m.vrma"},pair_khs_f_n30:{label:"\u53CC\u4EBA\xB7\u80CC\u9762\u6253\u6869\u6D3B\u585E",keywords:["\u53CC\u4EBA\u80CC\u9762\u6253\u6869\u6D3B\u585E","\u80CC\u9762\u6253\u6869\u6D3B\u585E\u53CC\u4EBA","\u53CC\u4EBA\u80CC\u9762\u676D\u6253\u3061\u30D4\u30B9\u30C8\u30F3","\u80CC\u9762\u6253\u6869\u6D3B\u585E","\u80CC\u9762\u676D\u6253\u3061\u30D4\u30B9\u30C8\u30F3","khs_f_n30","khs_m_n30"],file_f:"models/vrm/actions/pair/khs_f_n30__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n30__m.vrma"},pair_khs_f_n31:{label:"\u53CC\u4EBA\xB7\u6276\u5899\u80CC\u9762\u9A91\u4E58",keywords:["\u53CC\u4EBA\u6276\u5899\u80CC\u9762\u9A91\u4E58","\u6276\u5899\u80CC\u9762\u9A91\u4E58\u53CC\u4EBA","\u53CC\u4EBA\u58C1\u624B\u3064\u304D\u80CC\u9762\u9A0E\u4E57\u4F4D","\u6276\u5899\u80CC\u9762\u9A91\u4E58","\u58C1\u624B\u3064\u304D\u80CC\u9762\u9A0E\u4E57\u4F4D","khs_f_n31","khs_m_n31"],file_f:"models/vrm/actions/pair/khs_f_n31__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n31__m.vrma"},pair_khs_f_n32:{label:"\u53CC\u4EBA\xB7\u9999\u8549\u8239\u9A91\u4E58\u4F4D",keywords:["\u53CC\u4EBA\u9999\u8549\u8239\u9A91\u4E58\u4F4D","\u9999\u8549\u8239\u9A91\u4E58\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u30D0\u30CA\u30CA\u30DC\u30FC\u30C8\u9A0E\u4E57\u4F4D","\u9999\u8549\u8239\u9A91\u4E58\u4F4D","\u30D0\u30CA\u30CA\u30DC\u30FC\u30C8\u9A0E\u4E57\u4F4D","khs_f_n32","khs_m_n32"],file_f:"models/vrm/actions/pair/khs_f_n32__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n32__m.vrma"},pair_khs_f_n33:{label:"\u53CC\u4EBA\xB7\u9999\u8549\u8239\u540E\u5165",keywords:["\u53CC\u4EBA\u9999\u8549\u8239\u540E\u5165","\u9999\u8549\u8239\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u30D0\u30CA\u30CA\u30DC\u30FC\u30C8\u5F8C\u80CC\u4F4D","\u9999\u8549\u8239\u540E\u5165","\u30D0\u30CA\u30CA\u30DC\u30FC\u30C8\u5F8C\u80CC\u4F4D","khs_f_n33","khs_m_n33"],file_f:"models/vrm/actions/pair/khs_f_n33__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n33__m.vrma"},pair_khs_f_n34:{label:"\u53CC\u4EBA\xB7\u7403\u7F51\u540E\u5165",keywords:["\u53CC\u4EBA\u7403\u7F51\u540E\u5165","\u7403\u7F51\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u30CD\u30C3\u30C8\u5F8C\u80CC\u4F4D","\u7403\u7F51\u540E\u5165","\u30CD\u30C3\u30C8\u5F8C\u80CC\u4F4D","khs_f_n34","khs_m_n34"],file_f:"models/vrm/actions/pair/khs_f_n34__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n34__m.vrma"},pair_khs_f_n35:{label:"\u53CC\u4EBA\xB7\u4E52\u4E53\u53F0\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u4E52\u4E53\u53F0\u6B63\u5E38\u4F4D","\u4E52\u4E53\u53F0\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5353\u7403\u53F0\u6B63\u5E38\u4F4D","\u4E52\u4E53\u53F0\u6B63\u5E38\u4F4D","\u5353\u7403\u53F0\u6B63\u5E38\u4F4D","khs_f_n35","khs_m_n35"],file_f:"models/vrm/actions/pair/khs_f_n35__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n35__m.vrma"},pair_khs_f_n36:{label:"\u53CC\u4EBA\xB7\u4E52\u4E53\u53F0\u540E\u5165",keywords:["\u53CC\u4EBA\u4E52\u4E53\u53F0\u540E\u5165","\u4E52\u4E53\u53F0\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u5353\u7403\u53F0\u30D0\u30C3\u30AF","\u4E52\u4E53\u53F0\u540E\u5165","\u5353\u7403\u53F0\u30D0\u30C3\u30AF","khs_f_n36","khs_m_n36"],file_f:"models/vrm/actions/pair/khs_f_n36__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n36__m.vrma"},pair_khs_f_n37:{label:"\u53CC\u4EBA\xB7\u4E52\u4E53\u53F0\u7AD9\u7ACB\u4F4D",keywords:["\u53CC\u4EBA\u4E52\u4E53\u53F0\u7AD9\u7ACB\u4F4D","\u4E52\u4E53\u53F0\u7AD9\u7ACB\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5353\u7403\u53F0\u7ACB\u4F4D","\u4E52\u4E53\u53F0\u7AD9\u7ACB\u4F4D","\u5353\u7403\u53F0\u7ACB\u4F4D","khs_f_n37","khs_m_n37"],file_f:"models/vrm/actions/pair/khs_f_n37__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n37__m.vrma"},pair_khs_f_n38:{label:"\u53CC\u4EBA\xB7\u5730\u9762\u6491\u624B\u540E\u5165",keywords:["\u53CC\u4EBA\u5730\u9762\u6491\u624B\u540E\u5165","\u5730\u9762\u6491\u624B\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u5E8A\u624B\u4ED8\u304D\u30D0\u30C3\u30AF","\u5730\u9762\u6491\u624B\u540E\u5165","\u5E8A\u624B\u4ED8\u304D\u30D0\u30C3\u30AF","khs_f_n38","khs_m_n38"],file_f:"models/vrm/actions/pair/khs_f_n38__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n38__m.vrma"},pair_khs_f_n39:{label:"\u53CC\u4EBA\xB7\u62B1\u819D\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u62B1\u819D\u6B63\u5E38\u4F4D","\u62B1\u819D\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u819D\u62B1\u3048\u6B63\u5E38\u4F4D","\u62B1\u819D\u6B63\u5E38\u4F4D","\u819D\u62B1\u3048\u6B63\u5E38\u4F4D","khs_f_n39","khs_m_n39"],file_f:"models/vrm/actions/pair/khs_f_n39__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n39__m.vrma"},pair_khs_f_n40:{label:"\u53CC\u4EBA\xB7\u5927\u8DE8\u817F\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u5927\u8DE8\u817F\u6B63\u5E38\u4F4D","\u5927\u8DE8\u817F\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5927\u80A1\u958B\u304D\u6B63\u5E38\u4F4D","\u5927\u8DE8\u817F\u6B63\u5E38\u4F4D","\u5927\u80A1\u958B\u304D\u6B63\u5E38\u4F4D","khs_f_n40","khs_m_n40"],file_f:"models/vrm/actions/pair/khs_f_n40__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n40__m.vrma"},pair_khs_f_n41:{label:"\u53CC\u4EBA\xB7\u62B1\u8170\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u62B1\u8170\u6B63\u5E38\u4F4D","\u62B1\u8170\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u8170\u62B1\u3048\u6B63\u5E38\u4F4D","\u62B1\u8170\u6B63\u5E38\u4F4D","\u8170\u62B1\u3048\u6B63\u5E38\u4F4D","khs_f_n41","khs_m_n41"],file_f:"models/vrm/actions/pair/khs_f_n41__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n41__m.vrma"},pair_khs_f_n42:{label:"\u53CC\u4EBA\xB7\u4FEF\u5367\u540E\u5165",keywords:["\u53CC\u4EBA\u4FEF\u5367\u540E\u5165","\u4FEF\u5367\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u4F0F\u305B\u5F8C\u80CC\u4F4D","\u4FEF\u5367\u540E\u5165","\u4F0F\u305B\u5F8C\u80CC\u4F4D","khs_f_n42","khs_m_n42"],file_f:"models/vrm/actions/pair/khs_f_n42__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n42__m.vrma"},pair_khs_f_n43:{label:"\u53CC\u4EBA\xB7\u7275\u624B\u9A91\u4E58\u4F4D",keywords:["\u53CC\u4EBA\u7275\u624B\u9A91\u4E58\u4F4D","\u7275\u624B\u9A91\u4E58\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u624B\u3064\u306A\u304E\u9A0E\u4E57\u4F4D","\u7275\u624B\u9A91\u4E58\u4F4D","\u624B\u3064\u306A\u304E\u9A0E\u4E57\u4F4D","khs_f_n43","khs_m_n43"],file_f:"models/vrm/actions/pair/khs_f_n43__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n43__m.vrma"},pair_khs_f_n44:{label:"\u53CC\u4EBA\xB7\u80CC\u9762\u9A91\u4E58\u4F4D",keywords:["\u53CC\u4EBA\u80CC\u9762\u9A91\u4E58\u4F4D","\u80CC\u9762\u9A91\u4E58\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u80CC\u9762\u9A0E\u4E57\u4F4D","\u80CC\u9762\u9A91\u4E58\u4F4D","\u80CC\u9762\u9A0E\u4E57\u4F4D","khs_f_n44","khs_m_n44"],file_f:"models/vrm/actions/pair/khs_f_n44__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n44__m.vrma"},pair_khs_f_n45:{label:"\u53CC\u4EBA\xB7\u80CC\u9762\u4FA7\u5367\u4F4D",keywords:["\u53CC\u4EBA\u80CC\u9762\u4FA7\u5367\u4F4D","\u80CC\u9762\u4FA7\u5367\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u80CC\u9762\u5074\u4F4D","\u80CC\u9762\u4FA7\u5367\u4F4D","\u80CC\u9762\u5074\u4F4D","khs_f_n45","khs_m_n45"],file_f:"models/vrm/actions/pair/khs_f_n45__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n45__m.vrma"},pair_khs_f_n46:{label:"\u53CC\u4EBA\xB7\u5730\u9762\u9762\u5BF9\u9762\u5750\u4F4D",keywords:["\u53CC\u4EBA\u5730\u9762\u9762\u5BF9\u9762\u5750\u4F4D","\u5730\u9762\u9762\u5BF9\u9762\u5750\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5E8A\u5BFE\u9762\u5EA7\u4F4D","\u5730\u9762\u9762\u5BF9\u9762\u5750\u4F4D","\u5E8A\u5BFE\u9762\u5EA7\u4F4D","khs_f_n46","khs_m_n46"],file_f:"models/vrm/actions/pair/khs_f_n46__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n46__m.vrma"},pair_khs_f_n47:{label:"\u53CC\u4EBA\xB7\u642D\u817F\u9762\u5BF9\u9762\u5750\u4F4D",keywords:["\u53CC\u4EBA\u642D\u817F\u9762\u5BF9\u9762\u5750\u4F4D","\u642D\u817F\u9762\u5BF9\u9762\u5750\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u8DB3\u639B\u3051\u5BFE\u9762\u5EA7\u4F4D","\u642D\u817F\u9762\u5BF9\u9762\u5750\u4F4D","\u8DB3\u639B\u3051\u5BFE\u9762\u5EA7\u4F4D","khs_f_n47","khs_m_n47"],file_f:"models/vrm/actions/pair/khs_f_n47__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n47__m.vrma"},pair_khs_f_n48:{label:"\u53CC\u4EBA\xB7\u5730\u9762\u80CC\u9762\u5750\u4F4D",keywords:["\u53CC\u4EBA\u5730\u9762\u80CC\u9762\u5750\u4F4D","\u5730\u9762\u80CC\u9762\u5750\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u5E8A\u80CC\u9762\u5EA7\u4F4D","\u5730\u9762\u80CC\u9762\u5750\u4F4D","\u5E8A\u80CC\u9762\u5EA7\u4F4D","khs_f_n48","khs_m_n48"],file_f:"models/vrm/actions/pair/khs_f_n48__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n48__m.vrma"},pair_khs_f_n49:{label:"\u53CC\u4EBA\xB7\u6B63\u5750\u80CC\u9762\u5750\u4F4D",keywords:["\u53CC\u4EBA\u6B63\u5750\u80CC\u9762\u5750\u4F4D","\u6B63\u5750\u80CC\u9762\u5750\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u6B63\u5EA7\u80CC\u9762\u5EA7\u4F4D","\u6B63\u5750\u80CC\u9762\u5750\u4F4D","\u6B63\u5EA7\u80CC\u9762\u5EA7\u4F4D","khs_f_n49","khs_m_n49"],file_f:"models/vrm/actions/pair/khs_f_n49__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n49__m.vrma"},pair_khs_f_n50:{label:"\u53CC\u4EBA\xB7\u7ACB\u819D\u80CC\u9762\u5750\u4F4D",keywords:["\u53CC\u4EBA\u7ACB\u819D\u80CC\u9762\u5750\u4F4D","\u7ACB\u819D\u80CC\u9762\u5750\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u819D\u7ACB\u3066\u80CC\u9762\u5EA7\u4F4D","\u7ACB\u819D\u80CC\u9762\u5750\u4F4D","\u819D\u7ACB\u3066\u80CC\u9762\u5EA7\u4F4D","khs_f_n50","khs_m_n50"],file_f:"models/vrm/actions/pair/khs_f_n50__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n50__m.vrma"},pair_khs_f_n51:{label:"\u53CC\u4EBA\xB7\u62F1\u6865\u6B63\u5E38\u4F4D",keywords:["\u53CC\u4EBA\u62F1\u6865\u6B63\u5E38\u4F4D","\u62F1\u6865\u6B63\u5E38\u4F4D\u53CC\u4EBA","\u53CC\u4EBA\u30D6\u30EA\u30C3\u30B8\u6B63\u5E38\u4F4D","\u62F1\u6865\u6B63\u5E38\u4F4D","\u30D6\u30EA\u30C3\u30B8\u6B63\u5E38\u4F4D","khs_f_n51","khs_m_n51"],file_f:"models/vrm/actions/pair/khs_f_n51__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n51__m.vrma"},pair_khs_f_n52:{label:"\u53CC\u4EBA\xB7\u7AD9\u7ACB\u540E\u5165",keywords:["\u53CC\u4EBA\u7AD9\u7ACB\u540E\u5165","\u7AD9\u7ACB\u540E\u5165\u53CC\u4EBA","\u53CC\u4EBA\u7ACB\u3061\u30D0\u30C3\u30AF","\u7AD9\u7ACB\u540E\u5165","\u7ACB\u3061\u30D0\u30C3\u30AF","khs_f_n52","khs_m_n52"],file_f:"models/vrm/actions/pair/khs_f_n52__f.vrma",file_m:"models/vrm/actions/pair/khs_m_n52__m.vrma"},pair_ostim_both_lying:{label:"OStim\xB7\u53CC\u8EBA",keywords:["ostimboth_lying","ostim both_lying","ostim\xB7\u53CC\u8EBA","ostim2pbothlyingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_both_lying_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_both_lying_m.vrma"},pair_ostim_doggy_idle:{label:"OStim\xB7\u540E\u5165\u5F85\u673A",keywords:["ostimdoggy_idle","ostim doggy_idle","ostim\xB7\u540E\u5165\u5F85\u673A","ostim2pdoggyidlemf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_idle_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_idle_m.vrma"},pair_ostim_lying_kneeling:{label:"OStim\xB7\u8EBA\u8DEA\u59FF",keywords:["ostimlying_kneeling","ostim lying_kneeling","ostim\xB7\u8EBA\u8DEA\u59FF","ostim2plyingkneelingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_lying_kneeling_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_lying_kneeling_m.vrma"},pair_ostim_lying_on_top:{label:"OStim\xB7\u8EBAontop",keywords:["ostimlying_on_top","ostim lying_on_top","ostim\xB7\u8EBAontop","ostim2plyingontopmf"],file_f:"models/vrm/actions/pair_ostim/ostim_lying_on_top_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_lying_on_top_m.vrma"},pair_ostim_missionary_idle:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u5F85\u673A",keywords:["ostimmissionary_idle","ostim missionary_idle","ostim\xB7\u6B63\u5E38\u4F4D\u5F85\u673A","ostim2pmissionaryidlemf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_idle_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_idle_m.vrma"},pair_ostim_reverse_cowgirl_idle:{label:"OStim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u5F85\u673A",keywords:["ostimreverse_cowgirl_idle","ostim reverse_cowgirl_idle","ostim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u5F85\u673A","ostim2preversecowgirlidlemf"],file_f:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_idle_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_idle_m.vrma"},pair_ostim_sideways_idle:{label:"OStim\xB7\u4FA7\u5367\u5F85\u673A",keywords:["ostimsideways_idle","ostim sideways_idle","ostim\xB7\u4FA7\u5367\u5F85\u673A","ostim2psidewaysidlemf"],file_f:"models/vrm/actions/pair_ostim/ostim_sideways_idle_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sideways_idle_m.vrma"},pair_ostim_sitting_female_in:{label:"OStim\xB7\u5750\u4F4D\u5973\u5165",keywords:["ostimsitting_female_in","ostim sitting_female_in","ostim\xB7\u5750\u4F4D\u5973\u5165","ostim2psittingfemaleinmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sitting_female_in_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sitting_female_in_m.vrma"},pair_ostim_sitting_male_in:{label:"OStim\xB7\u5750\u4F4D\u7537\u5165",keywords:["ostimsitting_male_in","ostim sitting_male_in","ostim\xB7\u5750\u4F4D\u7537\u5165","ostim2psittingmaleinmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sitting_male_in_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sitting_male_in_m.vrma"},pair_ostim_sitting:{label:"OStim\xB7\u5750\u4F4D",keywords:["ostimsitting","ostim sitting","ostim\xB7\u5750\u4F4D","ostim2psittingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sitting_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sitting_m.vrma"},pair_ostim_standing_apart_female_behind:{label:"OStim\xB7\u7AD9\u7ACB\u5206\u5F00\u5973\u80CC\u540E",keywords:["ostimstanding_apart_female_behind","ostim standing_apart_female_behind","ostim\xB7\u7AD9\u7ACB\u5206\u5F00\u5973\u80CC\u540E","ostim2pstandingapartfemalebehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_apart_female_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_apart_female_behind_m.vrma"},pair_ostim_standing_apart:{label:"OStim\xB7\u7AD9\u7ACB\u5206\u5F00",keywords:["ostimstanding_apart","ostim standing_apart","ostim\xB7\u7AD9\u7ACB\u5206\u5F00","ostim2pstandingapartmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_apart_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_apart_m.vrma"},pair_ostim_standing_holding_from_behind:{label:"OStim\xB7\u7AD9\u7ACB\u62B1\u4ECE\u80CC\u540E",keywords:["ostimstanding_holding_from_behind","ostim standing_holding_from_behind","ostim\xB7\u7AD9\u7ACB\u62B1\u4ECE\u80CC\u540E","ostim2pstandingholdingfrombehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_holding_from_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_holding_from_behind_m.vrma"},pair_ostim_standing_holding:{label:"OStim\xB7\u7AD9\u7ACB\u62B1",keywords:["ostimstanding_holding","ostim standing_holding","ostim\xB7\u7AD9\u7ACB\u62B1","ostim2pstandingholdingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_holding_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_holding_m.vrma"},pair_ostim_standing_kneeling_female_behind:{label:"OStim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u5973\u80CC\u540E",keywords:["ostimstanding_kneeling_female_behind","ostim standing_kneeling_female_behind","ostim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u5973\u80CC\u540E","ostim2pstandingkneelingfemalebehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_female_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_female_behind_m.vrma"},pair_ostim_standing_kneeling:{label:"OStim\xB7\u7AD9\u7ACB\u8DEA\u59FF",keywords:["ostimstanding_kneeling","ostim standing_kneeling","ostim\xB7\u7AD9\u7ACB\u8DEA\u59FF","ostim2pstandingkneelingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_m.vrma"},pair_ostim_standing_squatting:{label:"OStim\xB7\u7AD9\u7ACB\u8E72\u59FF",keywords:["ostimstanding_squatting","ostim standing_squatting","ostim\xB7\u7AD9\u7ACB\u8E72\u59FF","ostim2pstandingsquattingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_squatting_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_squatting_m.vrma"},pair_ostim_squatting_behind_groping_butt_both_hands:{label:"OStim\xB7\u8E72\u59FF\u80CC\u540E\u629A\u6478\u81C0\u53CC\u624B",keywords:["ostimsquatting_behind_groping_butt_both_hands","ostim squatting_behind_groping_butt_both_hands","ostim\xB7\u8E72\u59FF\u80CC\u540E\u629A\u6478\u81C0\u53CC\u624B","ostim2psquattingbehindgropingbuttbothhandsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_behind_groping_butt_both_hands_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_behind_groping_butt_both_hands_m.vrma"},pair_ostim_standing_cuddle_from_behind:{label:"OStim\xB7\u7AD9\u7ACB\u4F9D\u504E\u4ECE\u80CC\u540E",keywords:["ostimstanding_cuddle_from_behind","ostim standing_cuddle_from_behind","ostim\xB7\u7AD9\u7ACB\u4F9D\u504E\u4ECE\u80CC\u540E","ostim2pstandingcuddlefrombehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_cuddle_from_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_cuddle_from_behind_m.vrma"},pair_ostim_standing_cuddle_holding_head:{label:"OStim\xB7\u7AD9\u7ACB\u4F9D\u504E\u62B1\u5934",keywords:["ostimstanding_cuddle_holding_head","ostim standing_cuddle_holding_head","ostim\xB7\u7AD9\u7ACB\u4F9D\u504E\u62B1\u5934","ostim2pstandingcuddleholdingheadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_cuddle_holding_head_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_cuddle_holding_head_m.vrma"},pair_ostim_standing_grinding_dry:{label:"OStim\xB7\u7AD9\u7ACB\u6469\u64E6\u5E72\u78E8",keywords:["ostimstanding_grinding_dry","ostim standing_grinding_dry","ostim\xB7\u7AD9\u7ACB\u6469\u64E6\u5E72\u78E8","ostim2pstandinggrindingdrymf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_grinding_dry_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_grinding_dry_m.vrma"},pair_ostim_standing_groping_breasts_from_behind:{label:"OStim\xB7\u7AD9\u7ACB\u629A\u6478\u80F8\u4ECE\u80CC\u540E",keywords:["ostimstanding_groping_breasts_from_behind","ostim standing_groping_breasts_from_behind","ostim\xB7\u7AD9\u7ACB\u629A\u6478\u80F8\u4ECE\u80CC\u540E","ostim2pstandinggropingbreastsfrombehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_groping_breasts_from_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_groping_breasts_from_behind_m.vrma"},pair_ostim_standing_hand_holding_high:{label:"OStim\xB7\u7AD9\u7ACB\u624B\u62B1\u9AD8\u4E3E",keywords:["ostimstanding_hand_holding_high","ostim standing_hand_holding_high","ostim\xB7\u7AD9\u7ACB\u624B\u62B1\u9AD8\u4E3E","ostim2pstandinghandholdinghighmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_high_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_high_m.vrma"},pair_ostim_standing_hand_holding_kiss:{label:"OStim\xB7\u7AD9\u7ACB\u624B\u62B1\u63A5\u543B",keywords:["ostimstanding_hand_holding_kiss","ostim standing_hand_holding_kiss","ostim\xB7\u7AD9\u7ACB\u624B\u62B1\u63A5\u543B","ostim2pstandinghandholdingkissmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_kiss_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_kiss_m.vrma"},pair_ostim_standing_hand_holding_low:{label:"OStim\xB7\u7AD9\u7ACB\u624B\u62B1\u4F4E",keywords:["ostimstanding_hand_holding_low","ostim standing_hand_holding_low","ostim\xB7\u7AD9\u7ACB\u624B\u62B1\u4F4E","ostim2pstandinghandholdinglowmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_low_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_hand_holding_low_m.vrma"},pair_ostim_standing_holding_chin_hug:{label:"OStim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4\u62E5\u62B1",keywords:["ostimstanding_holding_chin_hug","ostim standing_holding_chin_hug","ostim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4\u62E5\u62B1","ostim2pstandingholdingchinhugmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_hug_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_hug_m.vrma"},pair_ostim_standing_holding_chin_kiss:{label:"OStim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4\u63A5\u543B",keywords:["ostimstanding_holding_chin_kiss","ostim standing_holding_chin_kiss","ostim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4\u63A5\u543B","ostim2pstandingholdingchinkissmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_kiss_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_kiss_m.vrma"},pair_ostim_standing_holding_chin:{label:"OStim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4",keywords:["ostimstanding_holding_chin","ostim standing_holding_chin","ostim\xB7\u7AD9\u7ACB\u62B1\u4E0B\u5DF4","ostim2pstandingholdingchinmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_holding_chin_m.vrma"},pair_ostim_standing_hug_from_behind:{label:"OStim\xB7\u7AD9\u7ACB\u62E5\u62B1\u4ECE\u80CC\u540E",keywords:["ostimstanding_hug_from_behind","ostim standing_hug_from_behind","ostim\xB7\u7AD9\u7ACB\u62E5\u62B1\u4ECE\u80CC\u540E","ostim2pstandinghugfrombehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_hug_from_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_hug_from_behind_m.vrma"},pair_ostim_standing_hug:{label:"OStim\xB7\u7AD9\u7ACB\u62E5\u62B1",keywords:["ostimstanding_hug","ostim standing_hug","ostim\xB7\u7AD9\u7ACB\u62E5\u62B1","ostim2pstandinghugmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_hug_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_hug_m.vrma"},pair_ostim_standing_kiss_embrace:{label:"OStim\xB7\u7AD9\u7ACB\u63A5\u543B\u62E5\u543B",keywords:["ostimstanding_kiss_embrace","ostim standing_kiss_embrace","ostim\xB7\u7AD9\u7ACB\u63A5\u543B\u62E5\u543B","ostim2pstandingkissembracemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kiss_embrace_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kiss_embrace_m.vrma"},pair_ostim_standing_kiss_groping_butt:{label:"OStim\xB7\u7AD9\u7ACB\u63A5\u543B\u629A\u6478\u81C0",keywords:["ostimstanding_kiss_groping_butt","ostim standing_kiss_groping_butt","ostim\xB7\u7AD9\u7ACB\u63A5\u543B\u629A\u6478\u81C0","ostim2pstandingkissgropingbuttmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kiss_groping_butt_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kiss_groping_butt_m.vrma"},pair_ostim_standing_kiss_holding_hip:{label:"OStim\xB7\u7AD9\u7ACB\u63A5\u543B\u62B1\u80EF",keywords:["ostimstanding_kiss_holding_hip","ostim standing_kiss_holding_hip","ostim\xB7\u7AD9\u7ACB\u63A5\u543B\u62B1\u80EF","ostim2pstandingkissholdinghipmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kiss_holding_hip_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kiss_holding_hip_m.vrma"},pair_ostim_standing_kiss:{label:"OStim\xB7\u7AD9\u7ACB\u63A5\u543B",keywords:["ostimstanding_kiss","ostim standing_kiss","ostim\xB7\u7AD9\u7ACB\u63A5\u543B","ostim2pstandingkissmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kiss_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kiss_m.vrma"},pair_ostim_standing_spank_idle:{label:"OStim\xB7\u7AD9\u7ACB\u62CD\u81C0\u5F85\u673A",keywords:["ostimstanding_spank_idle","ostim standing_spank_idle","ostim\xB7\u7AD9\u7ACB\u62CD\u81C0\u5F85\u673A","ostim2pstandingspankidlemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_spank_idle_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_spank_idle_m.vrma"},pair_ostim_standing_spank:{label:"OStim\xB7\u7AD9\u7ACB\u62CD\u81C0",keywords:["ostimstanding_spank","ostim standing_spank","ostim\xB7\u7AD9\u7ACB\u62CD\u81C0","ostim2pstandingspankmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_spank_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_spank_m.vrma"},pair_ostim_cowgirl_holding_body:{label:"OStim\xB7\u9A91\u4E58\u4F4D\u62B1\u8EAB\u4F53",keywords:["ostimcowgirl_holding_body","ostim cowgirl_holding_body","ostim\xB7\u9A91\u4E58\u4F4D\u62B1\u8EAB\u4F53","ostim2pcowgirlholdingbodymf"],file_f:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_body_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_body_m.vrma"},pair_ostim_cowgirl_holding_breast:{label:"OStim\xB7\u9A91\u4E58\u4F4D\u62B1\u80F8",keywords:["ostimcowgirl_holding_breast","ostim cowgirl_holding_breast","ostim\xB7\u9A91\u4E58\u4F4D\u62B1\u80F8","ostim2pcowgirlholdingbreastmf"],file_f:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_breast_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_breast_m.vrma"},pair_ostim_cowgirl_holding_hip:{label:"OStim\xB7\u9A91\u4E58\u4F4D\u62B1\u80EF",keywords:["ostimcowgirl_holding_hip","ostim cowgirl_holding_hip","ostim\xB7\u9A91\u4E58\u4F4D\u62B1\u80EF","ostim2pcowgirlholdinghipmf"],file_f:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_hip_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_cowgirl_holding_hip_m.vrma"},pair_ostim_cowgirl:{label:"OStim\xB7\u9A91\u4E58\u4F4D",keywords:["ostimcowgirl","ostim cowgirl","ostim\xB7\u9A91\u4E58\u4F4D","ostim2pcowgirlmf"],file_f:"models/vrm/actions/pair_ostim/ostim_cowgirl_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_cowgirl_m.vrma"},pair_ostim_reverse_cowgirl_arch_back:{label:"OStim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u5F13\u80CC",keywords:["ostimreverse_cowgirl_arch_back","ostim reverse_cowgirl_arch_back","ostim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u5F13\u80CC","ostim2preversecowgirlarchbackmf"],file_f:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_arch_back_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_arch_back_m.vrma"},pair_ostim_reverse_cowgirl_butt_job:{label:"OStim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u81C0\u4EA4",keywords:["ostimreverse_cowgirl_butt_job","ostim reverse_cowgirl_butt_job","ostim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D\u81C0\u4EA4","ostim2preversecowgirlbuttjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_butt_job_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_butt_job_m.vrma"},pair_ostim_reverse_cowgirl:{label:"OStim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D",keywords:["ostimreverse_cowgirl","ostim reverse_cowgirl","ostim\xB7\u53CD\u5411\u9A91\u4E58\u4F4D","ostim2preversecowgirlmf"],file_f:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_reverse_cowgirl_m.vrma"},pair_ostim_doggy_style_holding_arms:{label:"OStim\xB7\u540E\u5165\u5F0F\u62B1\u624B\u81C2",keywords:["ostimdoggy_style_holding_arms","ostim doggy_style_holding_arms","ostim\xB7\u540E\u5165\u5F0F\u62B1\u624B\u81C2","ostim2pdoggystyleholdingarmsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_holding_arms_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_holding_arms_m.vrma"},pair_ostim_doggy_style_holding_arms_pull_up:{label:"OStim\xB7\u540E\u5165\u5F0F\u62B1\u624B\u81C2\u62C9\u8D77",keywords:["ostimdoggy_style_holding_arms_pull_up","ostim doggy_style_holding_arms_pull_up","ostim\xB7\u540E\u5165\u5F0F\u62B1\u624B\u81C2\u62C9\u8D77","ostim2pdoggystyleholdingarmspullupmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_holding_arms_pull_up_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_holding_arms_pull_up_m.vrma"},pair_ostim_doggy_style_low_holding_arm:{label:"OStim\xB7\u540E\u5165\u5F0F\u4F4E\u62B1\u81C2",keywords:["ostimdoggy_style_low_holding_arm","ostim doggy_style_low_holding_arm","ostim\xB7\u540E\u5165\u5F0F\u4F4E\u62B1\u81C2","ostim2pdoggystylelowholdingarmmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_holding_arm_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_holding_arm_m.vrma"},pair_ostim_doggy_style_low_looking_back:{label:"OStim\xB7\u540E\u5165\u5F0F\u4F4E\u56DE\u770B\u80CC",keywords:["ostimdoggy_style_low_looking_back","ostim doggy_style_low_looking_back","ostim\xB7\u540E\u5165\u5F0F\u4F4E\u56DE\u770B\u80CC","ostim2pdoggystylelowlookingbackmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_looking_back_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_looking_back_m.vrma"},pair_ostim_doggy_style_low:{label:"OStim\xB7\u540E\u5165\u5F0F\u4F4E",keywords:["ostimdoggy_style_low","ostim doggy_style_low","ostim\xB7\u540E\u5165\u5F0F\u4F4E","ostim2pdoggystylelowmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_low_m.vrma"},pair_ostim_doggy_style:{label:"OStim\xB7\u540E\u5165\u5F0F",keywords:["ostimdoggy_style","ostim doggy_style","ostim\xB7\u540E\u5165\u5F0F","ostim2pdoggystylemf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_m.vrma"},pair_ostim_doggy_style_no_hands:{label:"OStim\xB7\u540E\u5165\u5F0F\u65E0\u624B",keywords:["ostimdoggy_style_no_hands","ostim doggy_style_no_hands","ostim\xB7\u540E\u5165\u5F0F\u65E0\u624B","ostim2pdoggystylenohandsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_no_hands_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_no_hands_m.vrma"},pair_ostim_doggy_style_pressing_down:{label:"OStim\xB7\u540E\u5165\u5F0F\u538B\u4E0B",keywords:["ostimdoggy_style_pressing_down","ostim doggy_style_pressing_down","ostim\xB7\u540E\u5165\u5F0F\u538B\u4E0B","ostim2pdoggystylepressingdownmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_pressing_down_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_pressing_down_m.vrma"},pair_ostim_doggy_style_pulling_hair:{label:"OStim\xB7\u540E\u5165\u5F0F\u6293\u53D1",keywords:["ostimdoggy_style_pulling_hair","ostim doggy_style_pulling_hair","ostim\xB7\u540E\u5165\u5F0F\u6293\u53D1","ostim2pdoggystylepullinghairmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_pulling_hair_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_pulling_hair_m.vrma"},pair_ostim_doggy_style_squatting:{label:"OStim\xB7\u540E\u5165\u5F0F\u8E72\u59FF",keywords:["ostimdoggy_style_squatting","ostim doggy_style_squatting","ostim\xB7\u540E\u5165\u5F0F\u8E72\u59FF","ostim2pdoggystylesquattingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_doggy_style_squatting_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_doggy_style_squatting_m.vrma"},pair_ostim_face_riding:{label:"OStim\xB7\u8138\u9A91\u8138",keywords:["ostimface_riding","ostim face_riding","ostim\xB7\u8138\u9A91\u8138","ostim2pfaceridingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_face_riding_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_face_riding_m.vrma"},pair_ostim_face_sitting:{label:"OStim\xB7\u8138\u5750\u4F4D",keywords:["ostimface_sitting","ostim face_sitting","ostim\xB7\u8138\u5750\u4F4D","ostim2pfacesittingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_face_sitting_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_face_sitting_m.vrma"},pair_ostim_kneeling_behind_cunnilingus_holding_head:{label:"OStim\xB7\u8DEA\u59FF\u80CC\u540E\u8214\u9634\u62B1\u5934",keywords:["ostimkneeling_behind_cunnilingus_holding_head","ostim kneeling_behind_cunnilingus_holding_head","ostim\xB7\u8DEA\u59FF\u80CC\u540E\u8214\u9634\u62B1\u5934","ostim2pkneelingbehindcunnilingusholdingheadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_cunnilingus_holding_head_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_cunnilingus_holding_head_m.vrma"},pair_ostim_kneeling_behind_cunnilingus:{label:"OStim\xB7\u8DEA\u59FF\u80CC\u540E\u8214\u9634",keywords:["ostimkneeling_behind_cunnilingus","ostim kneeling_behind_cunnilingus","ostim\xB7\u8DEA\u59FF\u80CC\u540E\u8214\u9634","ostim2pkneelingbehindcunnilingusmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_cunnilingus_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_cunnilingus_m.vrma"},pair_ostim_kneeling_behind_tease_jerk:{label:"OStim\xB7\u8DEA\u59FF\u80CC\u540E\u6311\u9017\u64B8\u52A8",keywords:["ostimkneeling_behind_tease_jerk","ostim kneeling_behind_tease_jerk","ostim\xB7\u8DEA\u59FF\u80CC\u540E\u6311\u9017\u64B8\u52A8","ostim2pkneelingbehindteasejerkmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_tease_jerk_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_behind_tease_jerk_m.vrma"},pair_ostim_kneeling_blowjob_holding_head:{label:"OStim\xB7\u8DEA\u59FF\u53E3\u4EA4\u62B1\u5934",keywords:["ostimkneeling_blowjob_holding_head","ostim kneeling_blowjob_holding_head","ostim\xB7\u8DEA\u59FF\u53E3\u4EA4\u62B1\u5934","ostim2pkneelingblowjobholdingheadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_holding_head_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_holding_head_m.vrma"},pair_ostim_kneeling_blowjob_hold_legs:{label:"OStim\xB7\u8DEA\u59FF\u53E3\u4EA4\u62B1\u817F",keywords:["ostimkneeling_blowjob_hold_legs","ostim kneeling_blowjob_hold_legs","ostim\xB7\u8DEA\u59FF\u53E3\u4EA4\u62B1\u817F","ostim2pkneelingblowjobholdlegsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_hold_legs_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_hold_legs_m.vrma"},pair_ostim_kneeling_blowjob:{label:"OStim\xB7\u8DEA\u59FF\u53E3\u4EA4",keywords:["ostimkneeling_blowjob","ostim kneeling_blowjob","ostim\xB7\u8DEA\u59FF\u53E3\u4EA4","ostim2pkneelingblowjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_blowjob_m.vrma"},pair_ostim_kneeling_facefuck:{label:"OStim\xB7\u8DEA\u59FF\u6DF1\u5589",keywords:["ostimkneeling_facefuck","ostim kneeling_facefuck","ostim\xB7\u8DEA\u59FF\u6DF1\u5589","ostim2pkneelingfacefuckmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_facefuck_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_facefuck_m.vrma"},pair_ostim_kneeling_handjob:{label:"OStim\xB7\u8DEA\u59FF\u624B\u4EA4",keywords:["ostimkneeling_handjob","ostim kneeling_handjob","ostim\xB7\u8DEA\u59FF\u624B\u4EA4","ostim2pkneelinghandjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_handjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_handjob_m.vrma"},pair_ostim_kneeling_jerk_to_face:{label:"OStim\xB7\u8DEA\u59FF\u64B8\u52A8\u5411\u8138",keywords:["ostimkneeling_jerk_to_face","ostim kneeling_jerk_to_face","ostim\xB7\u8DEA\u59FF\u64B8\u52A8\u5411\u8138","ostim2pkneelingjerktofacemf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_jerk_to_face_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_jerk_to_face_m.vrma"},pair_ostim_kneeling_licking_penis:{label:"OStim\xB7\u8DEA\u59FF\u8214\u9633\u5177",keywords:["ostimkneeling_licking_penis","ostim kneeling_licking_penis","ostim\xB7\u8DEA\u59FF\u8214\u9633\u5177","ostim2pkneelinglickingpenismf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_licking_penis_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_licking_penis_m.vrma"},pair_ostim_standing_kneeling_boobjob:{label:"OStim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u4E73\u4EA4",keywords:["ostimstanding_kneeling_boobjob","ostim standing_kneeling_boobjob","ostim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u4E73\u4EA4","ostim2pstandingkneelingboobjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_boobjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_boobjob_m.vrma"},pair_ostim_standing_kneeling_titfuck:{label:"OStim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u4E73\u4EA4",keywords:["ostimstanding_kneeling_titfuck","ostim standing_kneeling_titfuck","ostim\xB7\u7AD9\u7ACB\u8DEA\u59FF\u4E73\u4EA4","ostim2pstandingkneelingtitfuckmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_titfuck_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kneeling_titfuck_m.vrma"},pair_ostim_lying_cunnilingus_holding_head:{label:"OStim\xB7\u8EBA\u8214\u9634\u62B1\u5934",keywords:["ostimlying_cunnilingus_holding_head","ostim lying_cunnilingus_holding_head","ostim\xB7\u8EBA\u8214\u9634\u62B1\u5934","ostim2plyingcunnilingusholdingheadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_holding_head_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_holding_head_m.vrma"},pair_ostim_lying_cunnilingus_leg_lock:{label:"OStim\xB7\u8EBA\u8214\u9634\u817F\u9501",keywords:["ostimlying_cunnilingus_leg_lock","ostim lying_cunnilingus_leg_lock","ostim\xB7\u8EBA\u8214\u9634\u817F\u9501","ostim2plyingcunnilingusleglockmf"],file_f:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_leg_lock_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_leg_lock_m.vrma"},pair_ostim_lying_cunnilingus:{label:"OStim\xB7\u8EBA\u8214\u9634",keywords:["ostimlying_cunnilingus","ostim lying_cunnilingus","ostim\xB7\u8EBA\u8214\u9634","ostim2plyingcunnilingusmf"],file_f:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_lying_cunnilingus_m.vrma"},pair_ostim_male_kneeling_all_fours_blow_job:{label:"OStim\xB7\u7537\u8DEA\u59FF\u5168\u56DB\u8DB3blow\u4EA4",keywords:["ostimmale_kneeling_all_fours_blow_job","ostim male_kneeling_all_fours_blow_job","ostim\xB7\u7537\u8DEA\u59FF\u5168\u56DB\u8DB3blow\u4EA4","ostim2pmalekneelingallfoursblowjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_male_kneeling_all_fours_blow_job_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_male_kneeling_all_fours_blow_job_m.vrma"},pair_ostim_male_sitting_blow_job:{label:"OStim\xB7\u7537\u5750\u4F4Dblow\u4EA4",keywords:["ostimmale_sitting_blow_job","ostim male_sitting_blow_job","ostim\xB7\u7537\u5750\u4F4Dblow\u4EA4","ostim2pmalesittingblowjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_male_sitting_blow_job_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_male_sitting_blow_job_m.vrma"},pair_ostim_male_sitting_hand_job:{label:"OStim\xB7\u7537\u5750\u4F4D\u624B\u4EA4",keywords:["ostimmale_sitting_hand_job","ostim male_sitting_hand_job","ostim\xB7\u7537\u5750\u4F4D\u624B\u4EA4","ostim2pmalesittinghandjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_male_sitting_hand_job_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_male_sitting_hand_job_m.vrma"},pair_ostim_male_sitting_prone_blow_job:{label:"OStim\xB7\u7537\u5750\u4F4D\u4FEF\u5367blow\u4EA4",keywords:["ostimmale_sitting_prone_blow_job","ostim male_sitting_prone_blow_job","ostim\xB7\u7537\u5750\u4F4D\u4FEF\u5367blow\u4EA4","ostim2pmalesittingproneblowjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_male_sitting_prone_blow_job_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_male_sitting_prone_blow_job_m.vrma"},pair_ostim_missionary_climax:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u9AD8\u6F6E",keywords:["ostimmissionary_climax","ostim missionary_climax","ostim\xB7\u6B63\u5E38\u4F4D\u9AD8\u6F6E","ostim2pmissionaryclimaxmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_climax_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_climax_m.vrma"},pair_ostim_missionary_hand_holding:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u624B\u62B1",keywords:["ostimmissionary_hand_holding","ostim missionary_hand_holding","ostim\xB7\u6B63\u5E38\u4F4D\u624B\u62B1","ostim2pmissionaryhandholdingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_hand_holding_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_hand_holding_m.vrma"},pair_ostim_missionary_kiss_foot:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B\u8DB3",keywords:["ostimmissionary_kiss_foot","ostim missionary_kiss_foot","ostim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B\u8DB3","ostim2pmissionarykissfootmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_foot_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_foot_m.vrma"},pair_ostim_missionary_kiss_leg_lock:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B\u817F\u9501",keywords:["ostimmissionary_kiss_leg_lock","ostim missionary_kiss_leg_lock","ostim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B\u817F\u9501","ostim2pmissionarykissleglockmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_leg_lock_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_leg_lock_m.vrma"},pair_ostim_missionary_kiss:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B",keywords:["ostimmissionary_kiss","ostim missionary_kiss","ostim\xB7\u6B63\u5E38\u4F4D\u63A5\u543B","ostim2pmissionarykissmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_kiss_m.vrma"},pair_ostim_missionary_legs_stretched:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u817F\u4F38\u5C55",keywords:["ostimmissionary_legs_stretched","ostim missionary_legs_stretched","ostim\xB7\u6B63\u5E38\u4F4D\u817F\u4F38\u5C55","ostim2pmissionarylegsstretchedmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_legs_stretched_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_legs_stretched_m.vrma"},pair_ostim_missionary_legs_together:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u817F\u5E76\u62E2",keywords:["ostimmissionary_legs_together","ostim missionary_legs_together","ostim\xB7\u6B63\u5E38\u4F4D\u817F\u5E76\u62E2","ostim2pmissionarylegstogethermf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_legs_together_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_legs_together_m.vrma"},pair_ostim_missionary_legs_up:{label:"OStim\xB7\u6B63\u5E38\u4F4D\u817F\u8D77",keywords:["ostimmissionary_legs_up","ostim missionary_legs_up","ostim\xB7\u6B63\u5E38\u4F4D\u817F\u8D77","ostim2pmissionarylegsupmf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_legs_up_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_legs_up_m.vrma"},pair_ostim_missionary:{label:"OStim\xB7\u6B63\u5E38\u4F4D",keywords:["ostimmissionary","ostim missionary","ostim\xB7\u6B63\u5E38\u4F4D","ostim2pmissionarymf"],file_f:"models/vrm/actions/pair_ostim/ostim_missionary_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_missionary_m.vrma"},pair_ostim_kneeling_tailjob:{label:"OStim\xB7\u8DEA\u59FF\u5C3E\u4EA4",keywords:["ostimkneeling_tailjob","ostim kneeling_tailjob","ostim\xB7\u8DEA\u59FF\u5C3E\u4EA4","ostim2pkneelingtailjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_kneeling_tailjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_kneeling_tailjob_m.vrma"},pair_ostim_standing_apart_handjob:{label:"OStim\xB7\u7AD9\u7ACB\u5206\u5F00\u624B\u4EA4",keywords:["ostimstanding_apart_handjob","ostim standing_apart_handjob","ostim\xB7\u7AD9\u7ACB\u5206\u5F00\u624B\u4EA4","ostim2pstandingaparthandjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_apart_handjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_apart_handjob_m.vrma"},pair_ostim_standing_fingering_from_behind:{label:"OStim\xB7\u7AD9\u7ACB\u6307\u4EA4\u4ECE\u80CC\u540E",keywords:["ostimstanding_fingering_from_behind","ostim standing_fingering_from_behind","ostim\xB7\u7AD9\u7ACB\u6307\u4EA4\u4ECE\u80CC\u540E","ostim2pstandingfingeringfrombehindmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_fingering_from_behind_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_fingering_from_behind_m.vrma"},pair_ostim_standing_handjob_r_kiss:{label:"OStim\xB7\u7AD9\u7ACB\u624B\u4EA4r\u63A5\u543B",keywords:["ostimstanding_handjob_r_kiss","ostim standing_handjob_r_kiss","ostim\xB7\u7AD9\u7ACB\u624B\u4EA4r\u63A5\u543B","ostim2pstandinghandjobrkissmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_handjob_r_kiss_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_handjob_r_kiss_m.vrma"},pair_ostim_standing_kiss_fingering:{label:"OStim\xB7\u7AD9\u7ACB\u63A5\u543B\u6307\u4EA4",keywords:["ostimstanding_kiss_fingering","ostim standing_kiss_fingering","ostim\xB7\u7AD9\u7ACB\u63A5\u543B\u6307\u4EA4","ostim2pstandingkissfingeringmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_kiss_fingering_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_kiss_fingering_m.vrma"},pair_ostim_prone_holding_legs_spread:{label:"OStim\xB7\u4FEF\u5367\u62B1\u817F\u5F20\u5F00",keywords:["ostimprone_holding_legs_spread","ostim prone_holding_legs_spread","ostim\xB7\u4FEF\u5367\u62B1\u817F\u5F20\u5F00","ostim2pproneholdinglegsspreadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_holding_legs_spread_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_holding_legs_spread_m.vrma"},pair_ostim_prone_holding:{label:"OStim\xB7\u4FEF\u5367\u62B1",keywords:["ostimprone_holding","ostim prone_holding","ostim\xB7\u4FEF\u5367\u62B1","ostim2pproneholdingmf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_holding_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_holding_m.vrma"},pair_ostim_prone_legs_spread:{label:"OStim\xB7\u4FEF\u5367\u817F\u5F20\u5F00",keywords:["ostimprone_legs_spread","ostim prone_legs_spread","ostim\xB7\u4FEF\u5367\u817F\u5F20\u5F00","ostim2ppronelegsspreadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_legs_spread_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_legs_spread_m.vrma"},pair_ostim_prone_male_mounted_crack_fuck:{label:"OStim\xB7\u4FEF\u5367\u7537\u9A91\u538B\u80A1\u95F4fuck",keywords:["ostimprone_male_mounted_crack_fuck","ostim prone_male_mounted_crack_fuck","ostim\xB7\u4FEF\u5367\u7537\u9A91\u538B\u80A1\u95F4fuck","ostim2ppronemalemountedcrackfuckmf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_male_mounted_crack_fuck_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_male_mounted_crack_fuck_m.vrma"},pair_ostim_prone_male_mounted:{label:"OStim\xB7\u4FEF\u5367\u7537\u9A91\u538B",keywords:["ostimprone_male_mounted","ostim prone_male_mounted","ostim\xB7\u4FEF\u5367\u7537\u9A91\u538B","ostim2ppronemalemountedmf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_male_mounted_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_male_mounted_m.vrma"},pair_ostim_prone:{label:"OStim\xB7\u4FEF\u5367",keywords:["ostimprone","ostim prone","ostim\xB7\u4FEF\u5367","ostim2ppronemf"],file_f:"models/vrm/actions/pair_ostim/ostim_prone_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_prone_m.vrma"},pair_ostim_sideways_grab_arm:{label:"OStim\xB7\u4FA7\u5367\u6293\u81C2",keywords:["ostimsideways_grab_arm","ostim sideways_grab_arm","ostim\xB7\u4FA7\u5367\u6293\u81C2","ostim2psidewaysgrabarmmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sideways_grab_arm_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sideways_grab_arm_m.vrma"},pair_ostim_sideways_holding_leg:{label:"OStim\xB7\u4FA7\u5367\u62B1\u817F",keywords:["ostimsideways_holding_leg","ostim sideways_holding_leg","ostim\xB7\u4FA7\u5367\u62B1\u817F","ostim2psidewaysholdinglegmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sideways_holding_leg_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sideways_holding_leg_m.vrma"},pair_ostim_sideways:{label:"OStim\xB7\u4FA7\u5367",keywords:["ostimsideways","ostim sideways","ostim\xB7\u4FA7\u5367","ostim2psidewaysmf"],file_f:"models/vrm/actions/pair_ostim/ostim_sideways_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_sideways_m.vrma"},pair_ostim_squatting_blowjob_holding_head:{label:"OStim\xB7\u8E72\u59FF\u53E3\u4EA4\u62B1\u5934",keywords:["ostimsquatting_blowjob_holding_head","ostim squatting_blowjob_holding_head","ostim\xB7\u8E72\u59FF\u53E3\u4EA4\u62B1\u5934","ostim2psquattingblowjobholdingheadmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_holding_head_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_holding_head_m.vrma"},pair_ostim_squatting_blowjob_masturbation:{label:"OStim\xB7\u8E72\u59FF\u53E3\u4EA4\u81EA\u6170",keywords:["ostimsquatting_blowjob_masturbation","ostim squatting_blowjob_masturbation","ostim\xB7\u8E72\u59FF\u53E3\u4EA4\u81EA\u6170","ostim2psquattingblowjobmasturbationmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_masturbation_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_masturbation_m.vrma"},pair_ostim_squatting_blowjob:{label:"OStim\xB7\u8E72\u59FF\u53E3\u4EA4",keywords:["ostimsquatting_blowjob","ostim squatting_blowjob","ostim\xB7\u8E72\u59FF\u53E3\u4EA4","ostim2psquattingblowjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_blowjob_m.vrma"},pair_ostim_squatting_face_fuck:{label:"OStim\xB7\u8E72\u59FF\u8138fuck",keywords:["ostimsquatting_face_fuck","ostim squatting_face_fuck","ostim\xB7\u8E72\u59FF\u8138fuck","ostim2psquattingfacefuckmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_face_fuck_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_face_fuck_m.vrma"},pair_ostim_squatting_handjob:{label:"OStim\xB7\u8E72\u59FF\u624B\u4EA4",keywords:["ostimsquatting_handjob","ostim squatting_handjob","ostim\xB7\u8E72\u59FF\u624B\u4EA4","ostim2psquattinghandjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_squatting_handjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_squatting_handjob_m.vrma"},pair_ostim_standing_behind_fuck_holding_arms:{label:"OStim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u62B1\u624B\u81C2",keywords:["ostimstanding_behind_fuck_holding_arms","ostim standing_behind_fuck_holding_arms","ostim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u62B1\u624B\u81C2","ostim2pstandingbehindfuckholdingarmsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_holding_arms_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_holding_arms_m.vrma"},pair_ostim_standing_behind_fuck_holding_wrists:{label:"OStim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u62B1\u8155",keywords:["ostimstanding_behind_fuck_holding_wrists","ostim standing_behind_fuck_holding_wrists","ostim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u62B1\u8155","ostim2pstandingbehindfuckholdingwristsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_holding_wrists_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_holding_wrists_m.vrma"},pair_ostim_standing_behind_fuck_masturbation:{label:"OStim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u81EA\u6170",keywords:["ostimstanding_behind_fuck_masturbation","ostim standing_behind_fuck_masturbation","ostim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u81EA\u6170","ostim2pstandingbehindfuckmasturbationmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_masturbation_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_masturbation_m.vrma"},pair_ostim_standing_behind_fuck:{label:"OStim\xB7\u7AD9\u7ACB\u80CC\u540Efuck",keywords:["ostimstanding_behind_fuck","ostim standing_behind_fuck","ostim\xB7\u7AD9\u7ACB\u80CC\u540Efuck","ostim2pstandingbehindfuckmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_m.vrma"},pair_ostim_standing_behind_fuck_no_hands:{label:"OStim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u65E0\u624B",keywords:["ostimstanding_behind_fuck_no_hands","ostim standing_behind_fuck_no_hands","ostim\xB7\u7AD9\u7ACB\u80CC\u540Efuck\u65E0\u624B","ostim2pstandingbehindfucknohandsmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_no_hands_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_behind_fuck_no_hands_m.vrma"},pair_ostim_standing_buttjob:{label:"OStim\xB7\u7AD9\u7ACB\u81C0\u4EA4",keywords:["ostimstanding_buttjob","ostim standing_buttjob","ostim\xB7\u7AD9\u7ACB\u81C0\u4EA4","ostim2pstandingbuttjobmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_buttjob_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_buttjob_m.vrma"},pair_ostim_standing_cunnilingus:{label:"OStim\xB7\u7AD9\u7ACB\u8214\u9634",keywords:["ostimstanding_cunnilingus","ostim standing_cunnilingus","ostim\xB7\u7AD9\u7ACB\u8214\u9634","ostim2pstandingcunnilingusmf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_cunnilingus_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_cunnilingus_m.vrma"},pair_ostim_undress_boots1:{label:"OStim\xB7\u8131\u8863\u9774",keywords:["ostimundress_boots1","ostim undress_boots1","ostim\xB7\u8131\u8863\u9774","ostim2pundressboots1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_boots1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_boots1_m.vrma"},pair_ostim_undress_bottom0:{label:"OStim\xB7\u8131\u8863\u4E0B\u88C5",keywords:["ostimundress_bottom0","ostim undress_bottom0","ostim\xB7\u8131\u8863\u4E0B\u88C5","ostim2pundressbottom0mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_bottom0_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_bottom0_m.vrma"},pair_ostim_undress_bottom1:{label:"OStim\xB7\u8131\u8863\u4E0B\u88C5",keywords:["ostimundress_bottom1","ostim undress_bottom1","ostim\xB7\u8131\u8863\u4E0B\u88C5","ostim2pundressbottom1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_bottom1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_bottom1_m.vrma"},pair_ostim_undress_gloves1:{label:"OStim\xB7\u8131\u8863\u624B\u5957",keywords:["ostimundress_gloves1","ostim undress_gloves1","ostim\xB7\u8131\u8863\u624B\u5957","ostim2pundressgloves1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_gloves1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_gloves1_m.vrma"},pair_ostim_undress_head1:{label:"OStim\xB7\u8131\u8863\u5934\u90E8",keywords:["ostimundress_head1","ostim undress_head1","ostim\xB7\u8131\u8863\u5934\u90E8","ostim2pundresshead1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_head1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_head1_m.vrma"},pair_ostim_undressing_hub0:{label:"OStim\xB7\u8131\u8863\u8131\u8863",keywords:["ostimundressing_hub0","ostim undressing_hub0","ostim\xB7\u8131\u8863\u8131\u8863","ostim2pundressinghub0mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undressing_hub0_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undressing_hub0_m.vrma"},pair_ostim_undressing_hub1:{label:"OStim\xB7\u8131\u8863hub1",keywords:["ostimundressing_hub1","ostim undressing_hub1","ostim\xB7\u8131\u8863hub1","ostim2pundressinghub1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undressing_hub1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undressing_hub1_m.vrma"},pair_ostim_undress_top1:{label:"OStim\xB7\u8131\u8863\u4E0A\u88C5",keywords:["ostimundress_top1","ostim undress_top1","ostim\xB7\u8131\u8863\u4E0A\u88C5","ostim2pundresstop1mf"],file_f:"models/vrm/actions/pair_ostim/ostim_undress_top1_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_undress_top1_m.vrma"},pair_ostim_standing_drained_male:{label:"OStim\xB7\u7AD9\u7ACB\u5438\u53D6\u7537",keywords:["ostimstanding_drained_male","ostim standing_drained_male","ostim\xB7\u7AD9\u7ACB\u5438\u53D6\u7537","ostim2pstandingdrainedmalemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_drained_male_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_drained_male_m.vrma"},pair_ostim_standing_vampire_bite_female:{label:"OStim\xB7\u7AD9\u7ACB\u5438\u8840\u9B3C\u54AC\u5973",keywords:["ostimstanding_vampire_bite_female","ostim standing_vampire_bite_female","ostim\xB7\u7AD9\u7ACB\u5438\u8840\u9B3C\u54AC\u5973","ostim2pstandingvampirebitefemalemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_vampire_bite_female_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_vampire_bite_female_m.vrma"},pair_ostim_standing_drained_female:{label:"OStim\xB7\u7AD9\u7ACB\u5438\u53D6\u5973",keywords:["ostimstanding_drained_female","ostim standing_drained_female","ostim\xB7\u7AD9\u7ACB\u5438\u53D6\u5973","ostim2pstandingdrainedfemalemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_drained_female_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_drained_female_m.vrma"},pair_ostim_standing_vampire_bite_male:{label:"OStim\xB7\u7AD9\u7ACB\u5438\u8840\u9B3C\u54AC\u7537",keywords:["ostimstanding_vampire_bite_male","ostim standing_vampire_bite_male","ostim\xB7\u7AD9\u7ACB\u5438\u8840\u9B3C\u54AC\u7537","ostim2pstandingvampirebitemalemf"],file_f:"models/vrm/actions/pair_ostim/ostim_standing_vampire_bite_male_f.vrma",file_m:"models/vrm/actions/pair_ostim/ostim_standing_vampire_bite_male_m.vrma"}};var Mg={parents:"parents",parent:"parents",master:"parents",master_bedroom:"parents",masterbedroom:"parents",mainbedroom:"parents",primarybedroom:"parents",cloak:"cloak",cloakroom:"cloak",wardrobe:"cloak",bath:"bath",masterbath:"bath",master_bath:"bath",masterbathroom:"bath",ensuite:"bath",study:"study",office:"study",library:"study",mine:"mine",myroom:"mine",bedroom:"mine",kidroom:"mine",childroom:"mine",children:"mine",balcony:"balcony",backporch:"balcony",porch:"balcony",terrace:"balcony",hall:"hall",corridor:"hall",hallway:"hall",entry:"entry",entrance:"entry",foyer:"entry",toilet:"toilet",guest_bath:"toilet",guestbath:"toilet",guestbathroom:"toilet",wc:"toilet",restroom:"toilet",kitchen:"kitchen",dining:"dining",diningroom:"dining",living:"living",livingroom:"living",lounge:"living",guest:"mine",guestroom:"mine",storage:"storage",storeroom:"storage",laundry:"laundry",utility:"laundry",den:"den",theater:"den",cinema:"den",media:"den",maid:"maid",maidroom:"maid",garage:"garage",outside:"outside",market:"outside",tree:"outside",street:"outside",yard:"outside",stairs:"stairs",staircase:"stairs",stair:"stairs"},PM=[[/主卧|父母卧室|母亲卧室|爸妈卧室|父母房|主卧室/,"parents"],[/主卫|主浴室|主人浴室/,"bath"],[/客卫|公共卫生间|卫生间|厕所|马桶/,"toilet"],[/峰儿房间|我的卧室|我的房间|次卧|儿童房|孩子房/,"mine"],[/客房|客卧/,"mine"],[/衣帽间|更衣室|衣柜间/,"cloak"],[/书房|办公房/,"study"],[/厨房/,"kitchen"],[/餐厅|饭厅/,"dining"],[/客厅|起居室/,"living"],[/阳台|露台/,"balcony"],[/后廊|后院/,"balcony"],[/走廊|过道/,"hall"],[/玄关|门厅|入户/,"entry"],[/储物间|储藏间|杂物间/,"storage"],[/洗衣房/,"laundry"],[/影音室|视听室|放映室/,"den"],[/佣人房|保姆房|阿姨房/,"maid"],[/车库|工具间/,"garage"],[/楼梯|梯间/,"stairs"],[/楼下|夜市|老槐|街|院子|户外/,"outside"]];function qa(r){if(!r)return"default";let e=String(r.id||"").trim().toLowerCase(),t=String(r.scene||"").trim().toLowerCase();for(let n of[t,e])if(n&&Mg[n])return Mg[n];let i=`${r.id||""} ${r.name||""}`;for(let[n,s]of PM)if(n.test(i))return s;return t&&t!=="default"&&t!=="auto"?t:e||"default"}var Ws=Math.PI/180,LM=["hips","spine","chest","upperChest","neck","head","jaw","leftEye","rightEye","leftShoulder","leftUpperArm","leftLowerArm","leftHand","rightShoulder","rightUpperArm","rightLowerArm","rightHand","leftUpperLeg","leftLowerLeg","leftFoot","leftToes","rightUpperLeg","rightLowerLeg","rightFoot","rightToes","leftThumbMetacarpal","leftThumbProximal","leftThumbIntermediate","leftThumbDistal","leftIndexProximal","leftIndexIntermediate","leftIndexDistal","leftMiddleProximal","leftMiddleIntermediate","leftMiddleDistal","leftRingProximal","leftRingIntermediate","leftRingDistal","leftLittleProximal","leftLittleIntermediate","leftLittleDistal","rightThumbMetacarpal","rightThumbProximal","rightThumbIntermediate","rightThumbDistal","rightIndexProximal","rightIndexIntermediate","rightIndexDistal","rightMiddleProximal","rightMiddleIntermediate","rightMiddleDistal","rightRingProximal","rightRingIntermediate","rightRingDistal","rightLittleProximal","rightLittleIntermediate","rightLittleDistal"],Ya=["happy","angry","sad","relaxed","surprised"],IM={leftUpperArm:[0,0,-70],rightUpperArm:[0,0,70],leftLowerArm:[0,-12,0],rightLowerArm:[0,12,0],leftHand:[0,0,-8],rightHand:[0,0,8]},Ai=(r,e,t)=>Math.max(e,Math.min(t,r)),Ad=r=>(r=Ai(r,0,1),r*r*(3-2*r)),br=class{constructor(e){this.q={},this.p={};for(let t of e)this.q[t]=new Me,this.p[t]=new T}reset(e){for(let t in this.q)this.q[t].copy(e[t].q),this.p[t].copy(e[t].p)}copyFrom(e){for(let t in this.q)this.q[t].copy(e.q[t]),this.p[t].copy(e.p[t])}static blend(e,t,i,n,s){for(let a in i.q)i.q[a].copy(e?e.q[a]:s[a].q).slerp(t.q[a],n),i.p[a].copy(e?e.p[a]:s[a].p).lerp(t.p[a],n)}},Rd=class{constructor(e,t){if(this.name=e&&e.name||"",this.duration=0,this.tracks=[],this.bones=new Set,this.posBones=new Set,!(!e||!e.tracks)){for(let i of e.tracks){let n=i.name.lastIndexOf(".");if(n<0)continue;let s=i.name.slice(0,n),a=i.name.slice(n+1),o=t.get(s);if(!o||a!=="quaternion"&&a!=="position")continue;let l;try{l=i.createInterpolant()}catch{continue}for(let c of i.times||[])Number.isFinite(c)&&c>this.duration&&(this.duration=c);this.tracks.push({bone:o,kind:a==="quaternion"?"q":"p",interp:l,frames:i.times?i.times.length:0}),this.bones.add(o),a==="position"&&this.posBones.add(o)}this.duration||(this.duration=e.duration||.001),this.duration=Math.max(this.duration,.001)}}sample(e,t){let i=Ai(e,0,this.duration);for(let n of this.tracks){let s;try{s=n.interp.evaluate(i)}catch{continue}s&&(n.kind==="q"?t.q[n.bone].fromArray(s):t.p[n.bone].fromArray(s))}}};function NM(r,e,t){return new Promise((i,n)=>{t.load(r,s=>{try{let a=s.userData&&s.userData.vrmAnimations,o=a&&a[0];if(!o){n(new Error("\u4E0D\u662F\u6709\u6548\u7684 VRMA\uFF1A"+r));return}let l=Xa(o,e);l.name=String(r).split("/").pop(),i(l)}catch(a){n(a)}},void 0,()=>n(new Error("VRMA \u52A0\u8F7D\u5931\u8D25\uFF1A"+r)))})}function kM(){let r=new Yr;return r.register(e=>new Hl(e)),r}function UM(r){return r.startsWith("left")?"right"+r.slice(4):r.startsWith("right")?"left"+r.slice(5):r}var Wl=class{constructor(e,t={}){this.vrm=e,this.cfg=Object.assign({transitionMs:380,breath:1,sway:1,idleHead:1,gaze:1,blink:!0,blinkMin:2.2,blinkMax:5.2,lipSync:!0,emotionFadeMs:260,emotionHoldSec:0,speakingGesture:1,...t},t),this.time=0,this.bones=[],this.nodes={},this.rest={},this.boneOfNode=new Map,this._initRig(),this._poseBase=new br(this.bones),this._poseOut=new br(this.bones),this._snapshot=new br(this.bones),this._lastPose=new br(this.bones),this._ovPose=new br(this.bones),this._lastPose.reset(this.rest),this.states={},this._current=null,this._stateReq=0,this._snapT=0,this._snapDur=0,this._needSpringReset=!1,this.standPose=t.standPose||IM,this.actions={},this._samplers=new Map,this._samplerLoading=new Map,this._vrmLoader=kM(),this.loader=t.loader||this._vrmLoader,this.overlays=[],this._ovReq={},this._exprNames=new Set;try{let i=this.vrm.expressionManager;if(i&&i.expressionMap)for(let n of Object.keys(i.expressionMap))this._exprNames.add(n)}catch{}this._emotionCur={},this._emotionTarget={},this._emotionWritten={};for(let i of Ya)this._emotionCur[i]=0,this._emotionTarget[i]=0,this._emotionWritten[i]=!1;this._emotionFadeMs=this.cfg.emotionFadeMs,this._emotionHold=0,this._blinkValue=0,this._blinkState=0,this._blinkTimer=1.2+Math.random()*1.5,this.gazeEnabled=t.gazeEnabled!==!1,this._gazeTarget={x:0,y:0},this._gazeSmooth={x:0,y:0},this._gazeInited=!1,this._gazeApplied={x:0,y:0},this._sac={x:0,y:0,tx:0,ty:0,timer:.6},this.speaking=!1,this.voiceLevel=0,this._mouthOpen=0,this._speechPose=0,this._visemeWritten={aa:!1,ih:!1,ou:!1,ee:!1,oh:!1},this._e=new Ut,this._dq=new Me,this._qy=new Me,this._qx=new Me,this._mq=new Me,this._axisY=new T(0,1,0),this._axisX=new T(1,0,0)}_initRig(){let e=this.vrm.humanoid;this._isVrm0=!!(this.vrm.meta&&String(this.vrm.meta.metaVersion)==="0");for(let t of LM){let i=null;try{i=e.getNormalizedBoneNode(t)}catch{}i&&(this.bones.push(t),this.nodes[t]=i,this.rest[t]={q:i.quaternion.clone(),p:i.position.clone()},this.boneOfNode.set(i.name,t))}this.masks=this._buildMasks()}_buildMasks(){let e=this.bones,t=l=>e.filter(c=>new RegExp("^"+l+"(Shoulder|UpperArm|LowerArm|Hand|Thumb|Index|Middle|Ring|Little)").test(c)),i=t("left"),n=t("right"),s=["neck","head"].filter(l=>e.includes(l)),o=[...["spine","chest","upperChest"].filter(l=>e.includes(l)),...s];return{full:new Set(e),upper:new Set([...o,...i,...n]),torso:new Set(o),head:new Set(s),headOnly:new Set(["head"].filter(l=>e.includes(l))),arms:new Set([...i,...n]),leftArm:new Set(i),rightArm:new Set(n)}}setConfig(e){e&&(e.standPose&&(this.standPose=e.standPose),Object.assign(this.cfg,e),e.gazeEnabled!==void 0&&(this.gazeEnabled=!!e.gazeEnabled),e.blink!==void 0&&(this.cfg.blink=!!e.blink))}setStandPose(e){e&&Object.keys(e).length&&(this.standPose=e)}defineStates(e){for(let[t,i]of Object.entries(e||{}))this.states[t]=Object.assign({id:t,type:i.clip?"clip":"procedural",loop:!0,speed:1,breath:1,sway:1},i)}defineActions(e){for(let[t,i]of Object.entries(e||{}))this.actions[t]=Object.assign({id:t,mask:"upper",group:"body",loop:!1,speed:1,fadeIn:180,fadeOut:260,mirror:!1},i)}_getSampler(e){if(this._samplers.has(e))return Promise.resolve(this._samplers.get(e));if(this._samplerLoading.has(e))return this._samplerLoading.get(e);let t=NM(e,this.vrm,this.loader).then(i=>{let n=new Rd(i,this.boneOfNode);if(!n.tracks.length)throw new Error("\u7247\u6BB5\u6CA1\u6709\u53EF\u7528\u7684\u9AA8\u9ABC\u8F68\u9053\uFF1A"+e);return this._samplers.set(e,n),this._samplerLoading.delete(e),n}).catch(i=>{throw this._samplerLoading.delete(e),i});return this._samplerLoading.set(e,t),t}async setBaseState(e,t={}){let i=this.states[e];if(!i)throw new Error("\u672A\u77E5\u5E95\u59FF\u52BF\u72B6\u6001\uFF1A"+e);let n=++this._stateReq,s=null;return i.type==="clip"&&i.clip&&(s=await this._getSampler(i.clip)),n!==this._stateReq?!1:(this._current?(this._snapshot.copyFrom(this._lastPose),this._snapT=0,this._snapDur=Math.max(0,(t.transitionMs!==void 0?Number(t.transitionMs):this.cfg.transitionMs)/1e3)):(this._snapT=0,this._snapDur=0),this._current={id:e,state:i,sampler:s,time:Number(i.startAt)||0,speed:Number(i.speed)||1},this._needSpringReset=!0,!0)}get currentStateId(){return this._current?this._current.id:null}async playOverlay(e,t={}){let i=typeof e=="string"?this.actions[e]:e;if(!i)throw new Error("\u672A\u6CE8\u518C\u7684\u53E0\u52A0\u52A8\u4F5C\uFF1A"+e);let n=i.id||i.label||i.clip||"overlay",s=(this._ovReq[n]||0)+1;this._ovReq[n]=s;let a=await this._getSampler(i.clip);if(this._ovReq[n]!==s)return null;let o=t.mask||i.mask||"upper",l=this.masks[o]||this.masks.upper,c=a.duration||.001,h=Ai(t.from!==void 0?Number(t.from):Number(i.from||0),0,Math.max(0,c-.02)),u=Ai(t.to!==void 0?Number(t.to):Number(i.to||c),h+.01,c),d=t.group||i.group||(o==="head"||o==="headOnly"?"head":"body");for(let f of this.overlays)f.group===d&&f.state!=="out"&&(f.state="out");let m={id:n,label:i.label||n,def:i,sampler:a,mask:l,maskName:o,mirror:!!(t.mirror!==void 0?t.mirror:i.mirror),lockRoot:!!(t.lockRoot!==void 0?t.lockRoot:i.lockRoot),group:d,loop:!!(t.loop!==void 0?t.loop:i.loop),speed:Math.max(.1,Number(t.speed!==void 0?t.speed:i.speed)||1),from:h,to:u,fadeIn:Math.max(1,Number(t.fadeIn!==void 0?t.fadeIn:i.fadeIn)||180),fadeOut:Math.max(1,Number(t.fadeOut!==void 0?t.fadeOut:i.fadeOut)||260),gain:Ai(t.weight!==void 0?Number(t.weight):1,0,1),weight:0,state:"in",time:t.startAt!==void 0?Ai(Number(t.startAt),h,u):h,onDone:typeof t.onDone=="function"?t.onDone:null,_done:!1};return this.overlays.push(m),m}stopOverlay(e,t){for(let i of[...this.overlays])(i===e||i.id===e||i.group===e)&&i.state!=="out"&&(i.state="out",t!==void 0&&(i.fadeOut=Math.max(1,Number(t)||i.fadeOut)))}stopAllOverlays(e){for(let t of this.overlays)t.state!=="out"&&(t.state="out",e!==void 0&&(t.fadeOut=Math.max(1,Number(e)||t.fadeOut)))}_onOverlayEnd(e){if(e.def&&e.def.thenState&&!e._thenDone){e._thenDone=!0;try{this.setBaseState(e.def.thenState,{transitionMs:0}).catch(()=>{})}catch{}}}_updateOverlays(e,t){let i=this.overlays;for(let n=i.length-1;n>=0;n--){let s=i[n];if(s.state==="in")s.weight+=e*1e3/s.fadeIn,s.weight>=1&&(s.weight=1,s.state="hold");else if(s.state==="hold")!s.loop&&s.time>=s.to-1e-4&&(s.state="out",this._onOverlayEnd(s));else if(s.state==="out"&&(s.weight-=e*1e3/s.fadeOut,s.weight<=0)){if(i.splice(n,1),s.onDone&&!s._done){s._done=!0;try{s.onDone(s)}catch{}}continue}s.time+=e*s.speed;let a=Math.max(.001,s.to-s.from),o;s.loop?o=s.from+((s.time-s.from)%a+a)%a:(o=Math.min(s.time,s.to),s.state==="hold"&&o>=s.to-1e-4&&(s.state="out",this._onOverlayEnd(s)));let l=Ad(s.weight)*s.gain;if(!(l<=5e-4)){s.sampler.sample(o,this._ovPose);for(let c of s.sampler.bones)if(s.mask.has(c))if(s.mirror){let h=UM(c),u=t.q[h];if(!u)continue;let d=this._ovPose.q[c];this._mq.set(d.x,-d.y,-d.z,d.w),u.slerp(this._mq,l),s.sampler.posBones.has(c)&&h==="hips"&&(t.p.hips.x+=(-this._ovPose.p.hips.x-t.p.hips.x)*l)}else{let h=t.q[c];if(!h)continue;if(h.slerp(this._ovPose.q[c],l),s.sampler.posBones.has(c)&&c==="hips"){let u=this._ovPose.p.hips;t.p.hips.y+=(u.y-t.p.hips.y)*l,s.lockRoot||(t.p.hips.x+=(u.x-t.p.hips.x)*l,t.p.hips.z+=(u.z-t.p.hips.z)*l)}}}}}_applyAdditive(e){let t=this.time,i=this.cfg,n=i.breath??1,s=i.sway??1,a=i.idleHead??1,o=(c,h,u,d)=>{let m=e.q[c];m&&(this._e.set(h*Ws,u*Ws,d*Ws,"XYZ"),this._dq.setFromEuler(this._e),m.multiply(this._dq))};if(n){let c=t*(Math.PI*2/3.8);o("spine",Math.sin(c+.4)*.7*n,0,0),o("chest",Math.sin(c)*1.5*n,0,0),o("upperChest",Math.sin(c+.2)*.5*n,0,0);for(let h of["left","right"])o(h+"UpperArm",Math.sin(c+1.8)*1.6*n,0,0),o(h+"LowerArm",Math.sin(c+1.2)*1.4*n,0,0)}if(s){let c=t*(Math.PI*2/7.6);o("hips",0,Math.sin(c*.7+.8)*.6*s,Math.sin(c)*.9*s),o("spine",0,0,Math.sin(c+.3)*.5*s),o("head",0,0,Math.sin(c*.5+.4)*.4*s)}a&&(o("neck",0,Math.sin(t*.42)*1.2*a,0),o("head",Math.sin(t*.27+1.1)*.9*a,Math.sin(t*.31+.6)*1.5*a,Math.sin(t*.23+2)*.5*a));let l=this._speechPose*(i.speakingGesture??1);l>.001&&(o("head",Math.sin(t*Math.PI*2*1.7)*.9*l,Math.sin(t*Math.PI*2*.55)*1.2*l,0),o("leftUpperArm",Math.sin(t*Math.PI*2*.8)*1.5*l,0,0),o("rightUpperArm",Math.sin(t*Math.PI*2*.8+1.3)*1.5*l,0,0))}setGaze(e,t){this._gazeTarget.x=Ai(Number(e)||0,-1.5,1.5),this._gazeTarget.y=Ai(Number(t)||0,-1.5,1.5)}setGazeEnabled(e){this.gazeEnabled=!!e}_applyGaze(e,t){let i=Math.max(0,Number(this.cfg.gaze)||0),n=this.gazeEnabled?this._gazeTarget.x*.72*i:0,s=this.gazeEnabled?this._gazeTarget.y*.72*i:0,a=1-Math.exp(-t*9);this._gazeInited||(this._gazeSmooth.x=n,this._gazeSmooth.y=s,this._gazeInited=!0),this._gazeSmooth.x+=(n-this._gazeSmooth.x)*a,this._gazeSmooth.y+=(s-this._gazeSmooth.y)*a;let o=this._sac;o.timer-=t,o.timer<=0&&(o.timer=.8+Math.random()*1.6,o.tx=(Math.random()*2-1)*.1,o.ty=(Math.random()*2-1)*.05);let l=1-Math.exp(-t*14);o.x+=(o.tx-o.x)*l,o.y+=(o.ty-o.y)*l;let c=Ai(this._gazeSmooth.x+o.x,-1.15,1.15),h=Ai(this._gazeSmooth.y+o.y,-1.15,1.15);if(this._gazeApplied={x:c,y:h},i<=1e-4)return;let u=[["upperChest",.06,.02,0],["neck",.14,.045,.02],["head",.3,.11,.07]];for(let[d,m,f,v]of u){let g=e.q[d];if(!g)continue;let y=c*m,x=-h*f+v*Math.min(1,i);Math.abs(y)<1e-5&&Math.abs(x)<1e-5||(this._qy.setFromAxisAngle(this._axisY,y),this._qx.setFromAxisAngle(this._axisX,x),g.premultiply(this._qx),g.premultiply(this._qy))}}_updateLookAt(){if(!(!this.vrm||!this.vrm.lookAt))try{let e=this.vrm.lookAt,t=this._gazeApplied||{x:0,y:0},i=Math.max(0,Number(this.cfg.gaze)||0);if(typeof e.yaw=="number"&&typeof e.pitch=="number"){e.yaw=t.x*28*Math.min(1,i),e.pitch=-t.y*22*Math.min(1,i);return}let n=e.target;n&&(n.position.set(t.x*2,1-t.y*1.5,5),typeof n.updateMatrixWorld=="function"&&n.updateMatrixWorld())}catch{}}_setExpr(e,t){let i=this.vrm.expressionManager;if(!(!i||!this._exprNames.has(e)))try{i.setValue(e,Ai(t,0,1))}catch{}}setEmotion(e,t=1,i={}){let n=e==="neutral"||e==="none"||e===""||e==null?null:String(e);for(let a of Ya)this._emotionTarget[a]=a===n&&this._exprNames.has(a)?Ai(Number(t),0,1):0;this._emotionFadeMs=Math.max(20,Number(i.fadeMs!==void 0?i.fadeMs:this.cfg.emotionFadeMs)||260);let s=i.holdSec!==void 0?Number(i.holdSec):Number(this.cfg.emotionHoldSec||0);this._emotionHold=s>0?s:0}blinkOnce(){this._blinkState===0&&(this._blinkState=1,this._blinkTimer=0)}_updateExpressions(e){if(this._emotionHold>0&&(this._emotionHold-=e,this._emotionHold<=0))for(let i of Ya)this._emotionTarget[i]=0;let t=e/Math.max(.02,this._emotionFadeMs/1e3);for(let i of Ya){let n=this._emotionCur[i],s=this._emotionTarget[i];n<s?n=Math.min(s,n+t):n>s&&(n=Math.max(s,n-t)),this._emotionCur[i]=n;let a=Ad(n);(a>5e-4||this._emotionWritten[i])&&(this._setExpr(i,a),this._emotionWritten[i]=a>5e-4)}}_updateBlink(e){if(!this._exprNames.has("blink"))return;if(!this.cfg.blink){this._blinkValue&&(this._blinkValue=0,this._blinkState=0,this._setExpr("blink",0));return}this._blinkTimer-=e,this._blinkState===0&&this._blinkTimer<=0&&(this._blinkState=1,this._blinkTimer=0);let t=12;switch(this._blinkState){case 1:this._blinkValue+=e*t,this._blinkValue>=1&&(this._blinkValue=1,this._blinkState=2,this._blinkTimer=.06);break;case 2:this._blinkTimer-=e,this._blinkTimer<=0&&(this._blinkState=3);break;case 3:this._blinkValue-=e*t,this._blinkValue<=0&&(this._blinkValue=0,this._blinkState=0,this._blinkTimer=this.cfg.blinkMin+Math.random()*Math.max(.1,this.cfg.blinkMax-this.cfg.blinkMin));break}this._setExpr("blink",this._blinkValue)}setSpeaking(e){this.speaking=!!e,this.speaking||(this.voiceLevel=0)}setVoiceLevel(e){this.voiceLevel=Ai(Number(e)||0,0,1)}_updateLipSync(e){let t=this.speaking&&this.cfg.lipSync?this.voiceLevel:0,i=t>this._mouthOpen?26:16;this._mouthOpen+=(t-this._mouthOpen)*(1-Math.exp(-e*i));let n=0,s=0,a=0,o=0,l=0;if(this._mouthOpen>.01){let h=this.time,u=.72+.28*Math.sin(h*15);n=this._mouthOpen*u*.95,a=this._mouthOpen*.36*Math.max(0,Math.sin(h*5.3)),s=this._mouthOpen*.22*Math.max(0,Math.sin(h*3.7+1.2)),o=this._mouthOpen*.18*Math.max(0,Math.sin(h*6.1+2.4))}let c=(h,u)=>{this._exprNames.has(h)&&(u>.001||this._visemeWritten[h])&&(this._setExpr(h,u),this._visemeWritten[h]=u>.001)};c("aa",n),c("ih",s),c("ou",a),c("ee",o),c("oh",l)}update(e){if(!this.vrm||!this.bones.length)return;let t=Ai(Number(e)||0,0,.1);this.time+=t;let i=this._poseBase;i.reset(this.rest);let n=this._current;if(n)if(n.time+=t*n.speed,n.sampler){let o=n.sampler.duration,l=n.state.loop===!1?Math.min(n.time,o):n.time%o;n.sampler.sample(l,i)}else{let o=n.state.pose||this.standPose;for(let l of Object.keys(o)){let c=i.q[l];if(!c)continue;let h=o[l],u=Array.isArray(h)?h:[Number(h&&h.x)||0,Number(h&&h.y)||0,Number(h&&h.z)||0];this._e.set((u[0]||0)*Ws,(u[1]||0)*Ws,(u[2]||0)*Ws,"XYZ"),c.setFromEuler(this._e),this._isVrm0&&c.set(-c.x,c.y,-c.z,c.w)}}this._updateOverlays(t,i),this._applyAdditive(i);let s=i;if(this._snapT<this._snapDur){this._snapT=Math.min(this._snapDur,this._snapT+t);let o=Ad(this._snapDur>0?this._snapT/this._snapDur:1);br.blend(this._snapshot,i,this._poseOut,o,this.rest),s=this._poseOut}this._lastPose.copyFrom(s),this._applyGaze(s,t);let a=this.speaking&&this.cfg.lipSync?1:0;this._speechPose+=(a-this._speechPose)*(1-Math.exp(-t*4));for(let o of this.bones){let l=this.nodes[o];l.quaternion.copy(s.q[o]),l.position.copy(s.p[o])}this._updateExpressions(t),this._updateBlink(t),this._updateLipSync(t),this._updateLookAt();try{this.vrm.update(Math.min(e||t,.05))}catch{}this._needSpringReset&&(this._needSpringReset=!1,this.resetSprings())}resetSprings(){try{this.vrm.scene.updateMatrixWorld(!0),this.vrm.springBoneManager&&this.vrm.springBoneManager.reset()}catch{}}getDebug(){let e=this._current,t={};for(let i of Ya)this._emotionCur[i]>.005&&(t[i]=+this._emotionCur[i].toFixed(2));return{state:e?e.id:null,transition:this._snapDur>0?+Ai(this._snapT/this._snapDur,0,1).toFixed(2):1,overlays:this.overlays.map(i=>({id:i.id,label:i.label,weight:+i.weight.toFixed(2),time:+i.time.toFixed(2),to:+i.to.toFixed(2),state:i.state,loop:i.loop,group:i.group,mask:i.maskName,mirror:i.mirror})),emotions:t,gaze:{x:+this._gazeTarget.x.toFixed(2),y:+this._gazeTarget.y.toFixed(2),sx:+this._gazeApplied.x.toFixed(2),sy:+this._gazeApplied.y.toFixed(2)},mouth:+this._mouthOpen.toFixed(2),speaking:!!this.speaking,blink:+this._blinkValue.toFixed(2),time:+this.time.toFixed(2)}}dispose(){this.overlays.length=0,this._samplers.clear(),this._samplerLoading.clear(),this.vrm=null}};var Et="actions/shapeweld/",_n="actions/",Cd={idle:{label:"\u5F85\u673A",clip:"__idle__",keywords:["\u5F85\u673A","idle"]},stand:{label:"\u7AD9\u7ACB",type:"procedural",keywords:["\u7AD9","\u76F4\u7ACB"]},relaxed:{label:"\u653E\u677E\u7AD9",clip:Et+"Weight_Shift_Idle.vrma",keywords:["\u653E\u677E","\u81EA\u7136\u7AD9\u59FF"]},crossed:{label:"\u62B1\u81C2",clip:Et+"Arms_Crossed_Idle.vrma",keywords:["\u62B1\u81C2","\u62B1\u7740\u624B\u81C2","\u62B1\u80F8","\u53C9\u624B"]},sit:{label:"\u5750",clip:Et+"Sitting_Idle.vrma",keywords:["\u5750","\u5750\u7740","\u5750\u59FF","sit","sitting"]},maleIdle:{label:"\u81EA\u7136\u7AD9",clip:Et+"Male_Idle.vrma",keywords:["\u7537\u7AD9","natural"]},catwalk:{label:"\u732B\u6B65\u7AD9",clip:Et+"Catwalk_Idle.vrma",keywords:["\u732B\u6B65"]},happyIdle:{label:"\u5F00\u5FC3\u5F85\u673A",clip:Et+"Male_HappyIdle.vrma",keywords:["\u5F00\u5FC3\u5F85\u673A"]},happySway:{label:"\u5F00\u5FC3\u6447\u6446",clip:Et+"Happy.vrma",keywords:["\u5F00\u5FC3\u6447\u6446","\u6447\u6446"]},walk:{label:"\u539F\u5730\u8D70",clip:Et+"Standard_Walk.vrma",keywords:["\u539F\u5730\u8D70","\u8E31\u6B65","\u8D70\u52A8"]}},jl={nod:{label:"\u70B9\u5934",clip:Et+"Nod_Yes.vrma",mask:"head",group:"head"},shake:{label:"\u6447\u5934",clip:Et+"Shake_No.vrma",mask:"head",group:"head"},wave:{label:"\u6325\u624B",clip:Et+"Wave.vrma",mask:"arms",group:"body"},waveBoth:{label:"\u53CC\u624B\u6325",clip:Et+"Wave_Both_Hands.vrma",mask:"arms",group:"body"},bow:{label:"\u97A0\u8EAC",clip:Et+"Bow.vrma",mask:"upper",group:"body"},salute:{label:"\u656C\u793C",clip:Et+"Salute.vrma",mask:"upper",group:"body"},clap:{label:"\u9F13\u638C",clip:Et+"Clap.vrma",mask:"upper",group:"body"},shrug:{label:"\u8038\u80A9",clip:Et+"Shrug.vrma",mask:"upper",group:"body"},laugh:{label:"\u5927\u7B11",clip:Et+"Laugh.vrma",mask:"upper",group:"body"},bashful:{label:"\u5BB3\u7F9E",clip:Et+"Bashful.vrma",mask:"upper",group:"body"},thinking:{label:"\u601D\u8003",clip:Et+"Thinking.vrma",mask:"upper",group:"body"},surprised:{label:"\u60CA\u8BB6",clip:Et+"Surprised.vrma",mask:"upper",group:"body"},facepalm:{label:"\u6342\u8138",clip:Et+"Facepalm.vrma",mask:"upper",group:"body"},angry:{label:"\u751F\u6C14",clip:_n+"Angry.vrma",mask:"upper",group:"body"},blush:{label:"\u8138\u7EA2",clip:_n+"Blush.vrma",mask:"upper",group:"body"},clapping2:{label:"\u9F13\u638C\xB7\u57FA\u7840",clip:_n+"Clapping.vrma",mask:"upper",group:"body"},goodbye:{label:"\u518D\u89C1",clip:_n+"Goodbye.vrma",mask:"upper",group:"body"},lookAround:{label:"\u5F20\u671B",clip:_n+"LookAround.vrma",mask:"upper",group:"body"},relax:{label:"\u4F38\u61D2\u8170",clip:_n+"Relax.vrma",mask:"upper",group:"body"},sad:{label:"\u96BE\u8FC7",clip:_n+"Sad.vrma",mask:"upper",group:"body"},sleepy:{label:"\u56F0\u5026",clip:_n+"Sleepy.vrma",mask:"upper",group:"body"},surprised2:{label:"\u60CA\u8BB6\xB7\u57FA\u7840",clip:_n+"Surprised.vrma",mask:"upper",group:"body"},thinking2:{label:"\u601D\u8003\xB7\u57FA\u7840",clip:_n+"Thinking.vrma",mask:"upper",group:"body"},jump:{label:"\u8DF3\u4E00\u4E0B",clip:_n+"Jump.vrma",mask:"full",group:"body",lockRoot:!0},sitDown:{label:"\u5750\u4E0B",clip:Et+"Sit_Down.vrma",mask:"full",group:"body",lockRoot:!0,thenState:"sit",fadeOut:320,keywords:["\u5750\u4E0B","\u5750\u4E0B\u53BB"]},backflip:{label:"\u540E\u7A7A\u7FFB",clip:Et+"Backflip.vrma",mask:"full",group:"body",lockRoot:!0,fadeOut:420},runFlip:{label:"\u52A9\u8DD1\u7A7A\u7FFB",clip:Et+"Male_Run2Flip.vrma",mask:"full",group:"body",lockRoot:!0,fadeOut:420},disco:{label:"\u8FEA\u65AF\u79D1",clip:Et+"Dance_Disco.vrma",mask:"full",group:"body",lockRoot:!0,fadeOut:420},hiphop:{label:"\u563B\u54C8\u821E",clip:Et+"Dance_Hip_Hop.vrma",mask:"full",group:"body",lockRoot:!0,fadeOut:420},breakdance:{label:"\u5730\u677F\u821E\u21BB",clip:Et+"Male_Breakdance.vrma",mask:"full",group:"body",lockRoot:!0,loop:!0},uprock:{label:"\u8857\u821E\u21BB",clip:Et+"Bboy_Uprock.vrma",mask:"full",group:"body",lockRoot:!0,loop:!0},waveDance:{label:"\u6CE2\u6D6A\u821E\u21BB",clip:Et+"Male_WaveDance.vrma",mask:"full",group:"body",lockRoot:!0,loop:!0},samba:{label:"\u6851\u5DF4\u21BB",clip:Et+"samba_dancing.vrma",mask:"full",group:"body",lockRoot:!0,loop:!0}};function bg(r,e,t){return!r||!r.clip?"":r.clip==="__idle__"?`${e}/models/vrm/${encodeURIComponent(t||"idle_loop.vrma")}`:`${e}/models/vrm/${r.clip.split("/").map(encodeURIComponent).join("/")}`}function Sg(r,e){return!r||!r.clip?"":`${e}/models/vrm/${r.clip.split("/").map(encodeURIComponent).join("/")}`}var rn=.04,wg="http://127.0.0.1:8760";function vw(r={}){let t=(r.cfg||{}).map3d||{},i=String(t.resourceBase||wg).trim().replace(/\/+$/,"")||wg,n=String(t.idleAction||"idle_loop.vrma").trim()||"idle_loop.vrma",s=Math.max(.8,Math.min(2.6,Number(t.wallHeight)||1.42)),a=r.container||null,o=r.overlay||null,l=typeof r.onStatus=="function"?r.onStatus:()=>{},c=new Yo({antialias:!0,powerPreference:"high-performance"});c.setPixelRatio(Math.min(typeof window<"u"&&window.devicePixelRatio||1,1.75)),c.setSize(640,420,!1),c.outputColorSpace=Xt,c.toneMapping=mp,c.toneMappingExposure=1.08,c.shadowMap.enabled=!0,c.shadowMap.type=dp,c.domElement.className="mari-hm3d-canvas",a&&a.appendChild(c.domElement);let h=new $o;h.background=new Ae("#101019"),h.fog=new Zo("#101019",42,95);let u=new ti(32,640/420,.1,220),d=new fl(16773596,2764613,1.55);h.add(d);let m=new Xr(16769213,2.2);m.position.set(-12,24,16),m.castShadow=!0,m.shadow.mapSize.set(1024,1024),m.shadow.camera.left=-18,m.shadow.camera.right=18,m.shadow.camera.top=16,m.shadow.camera.bottom=-16,m.shadow.camera.near=1,m.shadow.camera.far=70,m.shadow.bias=-6e-4,m.shadow.normalBias=.025,h.add(m);let f=new Xr(10469631,.55);f.position.set(18,12,-14),h.add(f);let v=new ft(new ur(90,70),new Tn({color:"#181722",roughness:1}));v.rotation.x=-Math.PI/2,v.position.y=-.16,v.receiveShadow=!0,h.add(v);let g=new Ml(70,35,3814994,2433846);g.position.y=-.145,g.material.transparent=!0,g.material.opacity=.32,h.add(g);let y=new Map;function x(p,M=.82,_=0,w={}){let A=`${p}|${M}|${_}|${JSON.stringify(w)}`;if(y.has(A))return y.get(A);let k=new Tn({color:p,roughness:M,metalness:_,...w});return y.set(A,k),k}function b(p="#bfe4f2",M=.28){return new Ei({color:p,transparent:!0,opacity:M,roughness:.08,metalness:0,transmission:0,side:Ji,depthWrite:!1})}function S(p){let M=document.createElement("canvas");M.width=256,M.height=256;let _=M.getContext("2d");if(p==="wood"){_.fillStyle="#a9784e",_.fillRect(0,0,256,256);let A=6;for(let k=0;k<A;k++){let V=k*256/A,D=["#b18055","#a27048","#b78a5e","#9c6b44"][k%4];_.fillStyle=D,_.fillRect(0,V+1,256,256/A-2),_.strokeStyle="rgba(60,36,22,.55)",_.lineWidth=2,_.beginPath(),_.moveTo(0,V),_.lineTo(256,V),_.stroke();for(let se=0;se<5;se++){_.strokeStyle="rgba(80,50,30,.12)",_.lineWidth=1,_.beginPath();let xe=V+4+Math.random()*(256/A-8);_.moveTo(0,xe),_.bezierCurveTo(80,xe+2,160,xe-2,256,xe),_.stroke()}let te=k%2*128;_.strokeStyle="rgba(55,32,20,.35)",_.lineWidth=1.5;for(let se=te;se<256;se+=128)_.beginPath(),_.moveTo(se,V),_.lineTo(se,V+256/A),_.stroke()}}else if(p==="tile"){_.fillStyle="#d8dfe2",_.fillRect(0,0,256,256),_.fillStyle="#cfd8dd";for(let A=0;A<4;A++)for(let k=0;k<4;k++)(A+k)%2===0&&_.fillRect(A*64,k*64,64,64);_.strokeStyle="rgba(120,135,145,.55)",_.lineWidth=2;for(let A=0;A<=4;A++)_.beginPath(),_.moveTo(A*64,0),_.lineTo(A*64,256),_.stroke(),_.beginPath(),_.moveTo(0,A*64),_.lineTo(256,A*64),_.stroke()}else if(p==="carpet"){_.fillStyle="#6d5a78",_.fillRect(0,0,256,256);for(let A=0;A<5e3;A++)_.fillStyle=`rgba(${180+Math.random()*40},${150+Math.random()*30},${190+Math.random()*30},.08)`,_.fillRect(Math.random()*256,Math.random()*256,2,2);_.strokeStyle="rgba(40,30,55,.2)",_.lineWidth=1;for(let A=0;A<256;A+=16)_.beginPath(),_.moveTo(0,A),_.lineTo(256,A),_.stroke()}else if(p==="concrete"){_.fillStyle="#8b8f96",_.fillRect(0,0,256,256);for(let A=0;A<600;A++){let k=Math.floor(110+Math.random()*45);_.fillStyle=`rgba(${k},${k},${k+4},.35)`,_.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*3,2+Math.random()*3)}}let w=new nl(M);return w.wrapS=w.wrapT=Wn,w.colorSpace=Xt,w.anisotropy=8,w}let P={wood:S("wood"),tile:S("tile"),carpet:S("carpet"),concrete:S("concrete")};function C(p,M){return["kitchen","bath","toilet","laundry","balcony"].includes(p)||["kitchen","bath","toilet","laundry","balcony"].includes(M)?"tile":["garage","outside"].includes(p)||M==="garage"?"concrete":["den","parents","mine"].includes(p)?"carpet":"wood"}function O(p){let M=C(qa(p),p.id),_=P[M].clone();_.needsUpdate=!0;let w=Math.max(1,p.w/(M==="wood"?2.2:1.6)),A=Math.max(1,p.d/(M==="wood"?1.4:1.6));return _.repeat.set(w,A),new Tn({map:_,roughness:M==="tile"?.45:.88,metalness:0})}let F=new dt;h.add(F);let E={wall:"#e9e2d6",wallBase:"#cfc5b6",wood:"#b98a5c",woodDark:"#78573c",woodLight:"#d3aa79",cream:"#f1e8d9",fabric:"#76879b",fabricWarm:"#b48678",teal:"#5f8c8d",plum:"#7c637f",white:"#f8f5ef",offwhite:"#e8e2d8",dark:"#2a2f38",screen:"#10141a",metal:"#9aa4ae",green:"#5b8b5f",greenDark:"#3e6b47",soil:"#5a4333",pink:"#d99aa6",accent:"#d79b5b",skin:"#e7b997",hair:"#3a2a26",water:"#7ec3d8",blanket:"#9c6670",yellow:"#e4c16d"};function R(p,M,_,w,A,k=0,V=0,D=0,te={}){let se=te.material||x(A,te.rough??.82,te.metal??0,te.extra||{}),xe=new ft(new hr(M,_,w),se);return xe.position.set(k,V+_/2,D),te.ry&&(xe.rotation.y=te.ry),te.rx&&(xe.rotation.x=te.rx),te.rz&&(xe.rotation.z=te.rz),xe.castShadow=te.cast!==!1,xe.receiveShadow=te.receive!==!1,p.add(xe),xe}function j(p,M,_,w,A,k=0,V=0,D=0,te=16,se={}){let xe=se.material||x(A,se.rough??.7,se.metal??.05),be=new ft(new wn(M,_,w,te),xe);return be.position.set(k,V+w/2,D),se.rx&&(be.rotation.x=se.rx),se.rz&&(be.rotation.z=se.rz),be.castShadow=se.cast!==!1,be.receiveShadow=se.receive!==!1,p.add(be),be}function Y(p,M,_,w=0,A=0,k=0,V={}){let D=new ft(new qn(M,16,12),V.material||x(_,V.rough??.8));return D.position.set(w,A,k),(V.sx||V.sy||V.sz)&&D.scale.set(V.sx||1,V.sy||1,V.sz||1),D.castShadow=V.cast!==!1,D.receiveShadow=!0,p.add(D),D}function K(p,M,_,w=0){let A=new dt;return A.position.set(M,0,_),A.rotation.y=w,p.add(A),A}function ee(p,M,_,w,A,k=.22){let V=new ft(new ur(M,_),new yi({color:0,transparent:!0,opacity:k,depthWrite:!1}));return V.rotation.x=-Math.PI/2,V.position.set(w,.021,A),p.add(V),V}function ne(p,M,_,w,A,k="#7f6887",V=0){let D=R(p,w,.025,A,k,M,.015,_,{ry:V,rough:1,cast:!1});return R(p,w*.86,.028,A*.78,"#94809b",M,.017,_,{ry:V,rough:1,cast:!1}),D}function oe(p,M,_,w=3.6,A=E.fabric,k=0){let V=K(p,M,_,k);R(V,w,.28,.92,E.woodDark,0,.1,0),R(V,w,.24,.86,A,0,.34,0),R(V,w,.6,.2,A,0,.52,.35),R(V,.22,.48,.9,A,-w/2+.1,.48,0),R(V,.22,.48,.9,A,w/2-.1,.48,0);let D=Math.max(2,Math.round(w/1.35)),te=(w-.5)/D;for(let se=0;se<D;se++)R(V,te-.06,.13,.62,A,-w/2+.25+te*(se+.5),.58,-.04,{rough:.95}),R(V,.08,.34,.48,se%2?E.cream:"#93a0b2",-w/2+.32+te*(se+.5),.68,.16,{ry:.2*(se%2?-1:1),rough:1});for(let se of[-w/2+.2,w/2-.2])R(V,.08,.1,.08,E.woodDark,se,0,.35);return V}function fe(p,M,_,w=E.fabricWarm,A=0){let k=K(p,M,_,A);return R(k,1.05,.3,.9,E.woodDark,0,.1,0),R(k,.95,.22,.82,w,0,.36,0),R(k,.95,.62,.18,w,0,.54,.36),R(k,.18,.46,.78,w,-.42,.5,0),R(k,.18,.46,.78,w,.42,.5,0),k}function me(p,M,_,w=2.1,A=1,k=.74,V=E.wood,D=E.woodDark,te=0){let se=K(p,M,_,te);R(se,w,.08,A,V,0,k-.08,0,{rough:.55});let xe=w/2-.12,be=A/2-.12;for(let Oe of[-xe,xe])for(let Le of[-be,be])R(se,.08,k-.08,.08,D,Oe,0,Le);return se}function Se(p,M,_,w=E.woodLight,A=0){let k=K(p,M,_,A);R(k,.48,.07,.48,w,0,.45,0),R(k,.48,.55,.07,w,0,.66,.22);for(let V of[-.19,.19])for(let D of[-.19,.19])R(k,.05,.45,.05,E.woodDark,V,0,D);return k}function Be(p,M,_,w=3.8,A=0){let k=K(p,M,_,A);return R(k,w,.48,.46,E.woodDark,0,.06,0),R(k,w+.06,.05,.5,E.wood,0,.54,0),R(k,w*.72,1.25,.07,E.dark,0,.95,-.15),R(k,w*.66,1.12,.02,E.screen,0,1.02,-.1,{rough:.16,metal:.2}),R(k,.28,.05,.22,E.dark,0,.56,-.12),R(k,.5,.06,.3,E.dark,w*.26,.59,.08),k}function re(p,M,_,w=1){let A=K(p,M,_,0);A.scale.setScalar(w),j(A,.28,.22,.42,"#b8a28b",0,0,0,14,{rough:.9}),j(A,.24,.24,.06,E.soil,0,.36,0,14),j(A,.045,.06,.9,E.greenDark,0,.38,0,8);let k=x(E.green,.9);for(let V=0;V<7;V++){let D=V/7*Math.PI*2,te=new ft(new qn(.26,10,8),k);te.scale.set(1.1,.32,.6),te.position.set(Math.cos(D)*.34,1.05+V%3*.18,Math.sin(D)*.34),te.rotation.set(.55*Math.sin(D),D,.5*Math.cos(D)),te.castShadow=!0,A.add(te)}return A}function _e(p,M,_){let w=K(p,M,_,0);j(w,.16,.22,.04,E.dark,0,0,0,16),j(w,.025,.025,1.35,E.dark,0,.04,0,8);let A=new ft(new wn(.24,.36,.38,20,1,!0),x("#f4d9ae",.7,0,{side:Ji,emissive:"#ffca82",emissiveIntensity:.35}));return A.position.set(0,1.5,0),A.castShadow=!0,w.add(A),w}function Ie(p,M,_,w=0){let A=K(p,M,_,w);return R(A,.92,1.85,.72,"#d7dce0",0,0,0,{rough:.35,metal:.35}),R(A,.03,.7,.02,E.dark,.38,.95,.37),R(A,.03,.3,.02,E.dark,.38,.45,.37),A}function Ne(p,M,_,w,A=.66,k=0,V=!1,D=!1){let te=K(p,M,_,k);R(te,w,.86,A,E.cream,0,.02,0,{rough:.6}),R(te,w+.05,.06,A+.06,E.counter,0,.88,0,{rough:.32});let se=Math.max(2,Math.round(w/.65));for(let xe=0;xe<se;xe++){let be=-w/2+w/se*(xe+.5);R(te,.025,.72,.02,"rgba(0,0,0,0)",be-w/se/2+.03,.14,A/2+.012,{cast:!1,material:x("#bdb4a5",.7)}),R(te,.16,.025,.025,E.dark,be,.62,A/2+.035,{rough:.3,metal:.6})}if(V&&(R(te,.72,.025,.42,"#8d989e",-w*.22,.935,0,{rough:.2,metal:.55}),R(te,.6,.03,.3,"#4c5d66",-w*.22,.94,0,{rough:.15,metal:.5}),j(te,.025,.025,.3,E.metal,-w*.22,.94,-A*.15,8),R(te,.26,.03,.03,E.metal,-w*.22+.1,1.22,-A*.15)),D){R(te,.72,.025,.44,"#20242b",w*.2,.935,0,{rough:.18,metal:.25});for(let xe of[-.18,.18])for(let be of[-.11,.11])j(te,.1,.1,.015,"#3f4650",w*.2+xe,.96,be,18)}return te}function Ee(p,M,_,w=2.4,A=0,k=E.wood){let V=K(p,M,_,A);R(V,w,2.05,.62,k,0,0,0,{rough:.65});let D=Math.max(2,Math.round(w/.8));for(let te=0;te<D;te++){let se=-w/2+w/D*(te+.5);R(V,.025,1.85,.015,E.woodDark,se,.1,.32,{cast:!1}),R(V,.025,.22,.04,E.metal,se+(te%2?.22:-.22),.95,.35,{rough:.3,metal:.6})}return V}function U(p,M,_,w=2.4,A=3.2,k=0,V=E.blanket){let D=K(p,M,_,k);R(D,w,.28,A,E.woodDark,0,.08,0),R(D,w+.12,1,.16,E.woodDark,0,.1,-A/2+.06),R(D,w-.12,.28,A-.2,E.white,0,.36,.05,{rough:.95}),R(D,w-.1,.08,A*.6,V,0,.62,A*.18,{rough:1}),R(D,w-.3,.1,.6,E.cream,0,.62,-A*.16,{rough:1});for(let te of[-w*.23,w*.23])R(D,w*.34,.13,.5,E.white,te,.66,-A/2+.45,{rough:1,ry:.05*Math.sign(te)});return D}function N(p,M,_,w=0){let A=K(p,M,_,w);R(A,.55,.5,.46,E.wood,0,.04,0),R(A,.17,.025,.025,E.metal,0,.3,.24,{rough:.3,metal:.6});let k=j(A,.08,.12,.28,E.accent,0,.54,0,12),V=new ft(new wn(.12,.2,.22,16,1,!0),x("#f5dfb8",.7,0,{side:Ji,emissive:"#ffcb82",emissiveIntensity:.4}));return V.position.set(0,.92,0),A.add(V),A}function W(p,M,_,w=1.9,A=.8,k=0){let V=K(p,M,_,k);R(V,w,.07,A,E.woodLight,0,.74,0,{rough:.55});for(let D of[-w/2+.08,w/2-.08])R(V,.08,.72,A-.1,E.woodDark,D,0,.02);return R(V,.9,.52,.05,E.dark,0,.98,-A/2+.18),R(V,.82,.44,.015,"#2b3c52",0,1.02,-A/2+.155,{rough:.22,metal:.2}),R(V,.08,.16,.08,E.dark,0,.82,-A/2+.2),R(V,.5,.025,.17,E.offwhite,.35,.81,.08),R(V,.16,.025,.24,E.dark,-.4,.81,.02),V}function G(p,M,_,w=2.2,A=0){let k=K(p,M,_,A);R(k,w,2,.36,E.woodDark,0,0,0);for(let V=0;V<5;V++){if(R(k,w-.12,.035,.4,E.wood,0,.08+V*.44,.02),V===4)continue;let D=-w/2+.16;for(;D<w/2-.2;){let te=.08+Math.random()*.09,se=.26+Math.random()*.1,xe=["#b25d5d","#5d7fb2","#c9a04f","#6f9a78","#8b6aa8","#c7c1b5"];R(k,te,se,.26,xe[Math.floor(Math.random()*xe.length)],D+te/2,.12+V*.44,.09,{rough:.9}),D+=te+.015}}return k}function B(p,M,_,w=0){let A=K(p,M,_,w);return R(A,2.1,.58,.95,E.white,0,0,0,{rough:.3}),R(A,1.82,.05,.68,"#6f9aa8",0,.54,0,{rough:.15}),R(A,1.7,.02,.56,E.water,0,.565,0,{rough:.08,metal:.05,extra:{transparent:!0,opacity:.85}}),j(A,.025,.025,.32,E.metal,1.02,.56,-.32,8),A}function H(p,M,_,w=0){let A=K(p,M,_,w);return R(A,.42,.68,.2,E.white,0,.02,-.28,{rough:.25}),R(A,.46,.36,.56,E.white,0,.02,.02,{rough:.25}),j(A,.25,.25,.07,E.white,0,.37,.05,20,{rough:.25}).scale.set(1,1,1.2),R(A,.36,.025,.16,"#d7dce0",0,.7,-.28,{rough:.2}),A}function L(p,M,_,w=1.5,A=0){let k=K(p,M,_,A);R(k,w,.78,.52,E.cream,0,.03,0,{rough:.6}),R(k,w+.04,.05,.56,E.counter,0,.83,0,{rough:.3});let V=R(k,.58,.09,.36,E.white,0,.87,.02,{rough:.18});return V.scale.y=.5,j(k,.022,.022,.26,E.metal,0,.88,-.16,8),R(k,.2,.025,.025,E.metal,.08,1.12,-.16),R(k,w*.72,.95,.04,"#c5d3d8",0,1.15,-.28,{rough:.1,metal:.55}),k}function z(p,M,_,w=1.5,A=1.5){let k=K(p,M,_,0);R(k,w,.07,A,"#d9e0e2",0,.01,0,{rough:.35});let V=b("#c9e8f4",.24);R(k,.035,1.9,A,"#fff",-w/2,.06,0,{material:V,cast:!1}),R(k,w,1.9,.035,"#fff",0,.06,-A/2,{material:V,cast:!1}),j(k,.022,.022,.6,E.metal,w/2-.2,1.55,-A/2+.12,8);let D=j(k,.12,.12,.035,E.metal,w/2-.2,2.13,-A/2+.12,18);return D.rotation.x=.3,k}function q(p,M,_,w=0){let A=K(p,M,_,w);R(A,.7,.86,.68,"#e2e5e8",0,.02,0,{rough:.35});let k=j(A,.22,.22,.05,"#5f6b75",0,.44,.35,20,{rough:.25,metal:.25});k.rotation.x=Math.PI/2;let V=j(A,.15,.15,.055,"#9bc6d8",0,.44,.37,20,{rough:.1});return V.rotation.x=Math.PI/2,R(A,.5,.08,.02,"#b7c0c8",0,.79,.35),A}function de(p,M,_){return _e(p,M,_)}function X(p,M,_,w=0){let A=K(p,M,_,w);R(A,1.95,.5,4.2,"#5d7694",0,.32,0,{rough:.32,metal:.35}),R(A,1.72,.52,2.15,"#4d6682",0,.82,.15,{rough:.25,metal:.3}),R(A,1.6,.4,.04,"#a9cde0",0,.98,-.98,{rough:.1,metal:.2}),R(A,1.6,.36,.04,"#9fc4d8",0,.96,1.26);for(let k of[-1,1])for(let V of[-1.3,1.3]){let D=j(A,.36,.36,.22,"#1d2026",k,.34,V,20,{rough:.85});D.rotation.z=Math.PI/2;let te=j(A,.18,.18,.24,"#9aa4ae",k,.34,V,14,{rough:.3,metal:.7});te.rotation.z=Math.PI/2}return R(A,1.2,.08,.05,"#ffe6a8",0,.52,-2.1,{rough:.25,extra:{emissive:"#ffd98a",emissiveIntensity:.8}}),A}function ce(p,M,_,w=1.6,A=0){let k=K(p,M,_,A);R(k,w,.06,.5,E.metal,0,1.35,0,{rough:.3,metal:.7});for(let V of[-w/2+.08,w/2-.08])R(k,.05,1.4,.05,E.metal,V,0,0,{rough:.3,metal:.7}),R(k,.05,.05,.55,E.metal,V,0,0,{rough:.3,metal:.7});for(let V=0;V<4;V++)R(k,.32,.72,.055,["#c7b299","#9fb0bd","#d6a5a5","#a7bfa1"][V],-w/2+.32+V*.34,.62,0,{rough:.95});return k}function he(p){let M=new dt;M.position.set(p.cx,0,p.cz),F.add(M);let{w:_,d:w}=p,A=qa(p);return isCorridor(p)?(_>4&&(ne(M,0,0,_*.9,Math.max(.25,w*.58),"#796684"),re(M,-_/2+1,0,.55),re(M,_/2-1,0,.55)),M):((ue[A]||ue[p.id]||ue.default)(M,_,w,p),M)}let ue={living(p,M,_){ne(p,0,.15,M*.62,_*.62,"#6f5d82"),Be(p,0,-_/2+.42,Math.min(4.2,M*.58)),oe(p,-.3,_/2-.72,Math.min(4.6,M*.6),E.fabric),me(p,-.3,.2,Math.min(2.2,M*.3),.95,.44,E.woodLight,E.woodDark),fe(p,M/2-1.15,.15,E.fabricWarm,-Math.PI/2.2),_e(p,-M/2+.65,-_/2+.7),re(p,M/2-.65,-_/2+.75,1.05),re(p,-M/2+.6,_/2-.55,.8),R(p,.75,.44,.75,E.wood,M/2-.8,.02,_/2-.75,{rough:.6})},dining(p,M,_){ne(p,0,0,M*.6,_*.46,"#735f77"),me(p,0,0,Math.min(2.7,M*.4),1.25,.76,E.wood,E.woodDark);let w=Math.min(2.7,M*.4);for(let k of[-w*.3,0,w*.3])Se(p,k,-1.05,E.woodLight,.05),Se(p,k,1.05,E.woodLight,Math.PI-.05);Ee(p,-M/2+.55,-_*.08,1.9,Math.PI/2,E.woodDark),re(p,M/2-.7,-_/2+.7,.9);let A=j(p,.4,.22,.32,"#f1d7aa",0,2.05,0,22,{material:x("#f1d7aa",.6,0,{emissive:"#ffc982",emissiveIntensity:.35,side:Ji,transparent:!0,opacity:.92})});A.castShadow=!1,j(p,.02,.02,.7,E.dark,0,2.35,0,8)},kitchen(p,M,_){Ne(p,-.5,-_/2+.42,M*.66,.68,0,!0,!0),Ie(p,-M/2+.75,-_/2+.55,0),Ne(p,M/2-.4,.2,2,.68,Math.PI/2,!1,!1),Ne(p,-.3,.55,2.5,.95,0,!1,!1);for(let w of[-1.25,0,1.25])j(p,.24,.22,.07,E.wood,w-.3,.56,1.38,18),j(p,.045,.045,.56,E.dark,w-.3,0,1.38,10),j(p,.2,.2,.035,E.dark,w-.3,0,1.38,18);for(let w of[-.9,.9]){let A=j(p,.26,.18,.25,E.accent,w,2,.3,18,{material:x(E.accent,.6,0,{emissive:"#ffb45f",emissiveIntensity:.4})});A.castShadow=!1,j(p,.015,.015,.55,E.dark,w,2.24,.3,8)}re(p,M/2-.7,_/2-.7,.75)},parents(p,M,_){ne(p,0,.2,M*.62,_*.58,"#695775"),U(p,0,-_/2+2.2,Math.min(2.7,M*.35),Math.min(3.2,_*.58),0,"#8f5d69"),N(p,-Math.min(2.7,M*.35)/2-.55,-_/2+1),N(p,Math.min(2.7,M*.35)/2+.55,-_/2+1),Ee(p,M/2-.42,.1,2.6,Math.PI/2,E.wood),re(p,-M/2+.6,_/2-.65,.9),R(p,1.4,.42,.55,E.fabricWarm,0,.04,_/2-.58,{rough:.95})},mine(p,M,_){ne(p,0,.1,M*.56,_*.56,"#61708a"),U(p,-M*.16,-_/2+2.15,Math.min(2.35,M*.3),Math.min(3.05,_*.56),0,E.fabric),N(p,-M*.16-Math.min(2.35,M*.3)/2-.5,-_/2+.95),W(p,M/2-1.65,_/2-.75,1.8,.75,Math.PI),Se(p,M/2-1.65,_/2-1.75,E.teal,.1),Ee(p,-M/2+.4,.5,2.2,Math.PI/2,E.woodLight),G(p,-M*.02,-_/2+.35,1.6,0),re(p,M/2-.55,-_/2+.65,.8),M>13&&(ne(p,1.8,.8,3.4,2.5,"#75617c"),oe(p,1.8,.25,2.8,"#8c6b78",0),me(p,1.8,1.45,1.6,.75,.42,E.woodLight,E.woodDark,0),re(p,3.9,-_/2+.7,.85))},bath(p,M,_){B(p,M/2-1.35,-_/2+.85,0),L(p,-M/2+1.55,-_/2+.38,1.8,0),H(p,-M/2+1.2,_/2-1,Math.PI/2),z(p,M/2-1.25,_/2-1.15,1.6,1.5),R(p,1.1,.025,.65,E.offwhite,-.2,.02,.9,{rough:1,cast:!1})},toilet(p,M,_){H(p,-.8,-_/2+.62,0),L(p,M/2-1.5,-_/2+.38,1.35,0),R(p,1.1,.025,.65,"#cfd8dc",0,.02,.5,{rough:1,cast:!1}),re(p,-M/2+.65,_/2-.65,.65)},study(p,M,_){ne(p,0,.5,M*.58,_*.5,"#705a5c"),W(p,0,-_/2+1.05,Math.min(2.6,M*.4),.95,0),Se(p,0,-_/2+2,"#3e566b",Math.PI),G(p,M/2-.4,.1,2.8,-Math.PI/2),G(p,-M/2+.4,.1,2.4,Math.PI/2),fe(p,-M/2+1.5,_/2-1.05,E.fabricWarm,.5),_e(p,-M/2+.65,-_/2+.65),re(p,M/2-.65,_/2-.65,.85)},balcony(p,M,_){me(p,-M*.12,0,1.1,1.1,.72,E.white,E.metal,0),j(p,.6,.6,.04,E.white,-M*.12,.7,0,24),Se(p,-M*.29,0,E.woodLight,Math.PI/2),Se(p,M*.05,0,E.woodLight,-Math.PI/2),re(p,-M/2+.65,-_/2+.65,1.15),re(p,-M/2+.65,_/2-.65,.95),re(p,M/2-.65,_/2-.65,1.05),re(p,M/2-.65,-_/2+.65,.8);let w=new dt;for(let A=0;A<=8;A++)R(w,.04,1,.04,E.dark,-M/2+.3+A*(M-.6)/8,0,_/2-.2);R(w,M-.55,.05,.07,E.dark,0,1,_/2-.2),p.add(w)},stairs(p,M,_){let w=Math.min(M*.46,1.2),A=Math.min(_*.76,3.1),k=12,V=-M/2+w/2+.28,D=-_/2+.38;for(let te=0;te<k;te++){let se=(te+1)*($e-.55)/k;R(p,w,.16,A/k,"#9a7b58",V,Math.max(0,se-.16),D+(te+.5)*(A/k),{rough:.82})}for(let te=0;te<=4;te++){let se=D+A*te/4,xe=Math.min($e-.45,Math.max(.8,te/4*($e-.55)+.75));R(p,.055,.95,.055,"#6b4a36",V+w/2-.04,xe-.45,se,{rough:.8})}R(p,.06,.06,A,"#6b4a36",V+w/2-.04,$e-.42,D+A/2,{rough:.8,rx:-.72}),R(p,.72,.62,.55,"#a78a67",V+w/2+.55,.31,D+A*.55,{rough:.88}),re(p,M/2-.5,_/2-.5,.55)},entry(p,M,_){ne(p,0,.2,M*.46,_*.5,"#77635f"),Ee(p,-M/2+.38,0,2.1,Math.PI/2,E.wood),R(p,1.4,.45,.5,E.woodLight,M/2-1.15,.04,-_/2+.5,{rough:.65}),R(p,1.45,.18,.5,E.fabric,M/2-1.15,.5,-_/2+.5,{rough:.95}),re(p,M/2-.65,_/2-.65,1),j(p,.035,.05,1.7,E.woodDark,-M/2+.8,0,_/2-.8,10);for(let w of[0,2.1,4.2])R(p,.6,.04,.04,E.woodDark,-M/2+.8+Math.cos(w)*.22,1.52,_/2-.8+Math.sin(w)*.22,{ry:w})},cloak(p,M,_){Ee(p,-M/2+.4,0,_*.6,Math.PI/2,E.wood),Ee(p,M/2-.4,0,_*.6,-Math.PI/2,E.wood),ne(p,0,0,M*.55,_*.55,"#7a6077"),R(p,2.2,.9,.85,E.cream,0,.04,0,{rough:.65}),R(p,2.26,.06,.9,E.wood,0,.94,0);for(let w of[-.7,0,.7])R(p,.02,.7,.02,E.woodDark,w,.15,.43,{cast:!1});re(p,0,-_/2+.7,.8)},storage(p,M,_){G(p,-M*.2,-_/2+.32,2.8,0),G(p,M/2-.32,0,2.6,-Math.PI/2);let w=["#b78f66","#8e9aad","#b57f7f","#839b7d"];for(let A=0;A<6;A++){let k=.7+A%2*.25;R(p,k,k,k,w[A%w.length],-M/2+1+A%3*1.05,0,_/2-1-Math.floor(A/3)*.9,{rough:.95})}ce(p,M*.1,.8,1.7,.2)},laundry(p,M,_){q(p,-1,-_/2+.5,0),q(p,-.2,-_/2+.5,0),Ne(p,M/2-1.55,-_/2+.42,1.8,.66,0,!0,!1),ce(p,1.1,.4,1.9,.1),re(p,-M/2+.65,_/2-.65,.65),R(p,.7,.45,.7,E.woodLight,M/2-1,.02,_/2-.8,{rough:.8})},den(p,M,_){ne(p,0,.4,M*.66,_*.62,"#5c4f6d"),Be(p,0,-_/2+.42,Math.min(4.6,M*.62)),oe(p,0,_/2-.72,Math.min(4.9,M*.62),"#6d657f"),fe(p,-M/2+1.15,.2,E.fabricWarm,Math.PI/2.2),fe(p,M/2-1.15,.2,E.fabricWarm,-Math.PI/2.2),me(p,0,.25,1.7,.9,.42,E.woodDark,E.woodDark);for(let w of[-M*.26,M*.26])Y(p,.52,E.fabricWarm,w,.34,_*.18,{sy:.62,sx:1.15});_e(p,-M/2+.65,-_/2+.7),R(p,.45,.35,.35,E.white,0,.42,.1,{rough:1})},maid(p,M,_){ne(p,0,.15,M*.5,_*.5,"#69707e"),U(p,-M*.12,-_/2+1.95,Math.min(2.1,M*.28),Math.min(2.7,_*.52),0,"#778ba0"),N(p,-M*.12-Math.min(2.1,M*.28)/2-.5,-_/2+.9),Ee(p,M/2-.4,.2,1.9,Math.PI/2,E.woodLight),W(p,-M/2+1.5,_/2-.75,1.6,.7,Math.PI),Se(p,-M/2+1.5,_/2-1.65,E.teal,.1)},garage(p,M,_){X(p,.2,.1,0),G(p,-M/2+.35,0,2.6,Math.PI/2),R(p,.7,.75,1.1,"#b84f4f",M/2-.65,.02,-_/2+.9,{rough:.4,metal:.25}),R(p,.45,.35,.4,"#d3a44f",M/2-1.45,.02,-_/2+.7,{rough:.8}),re(p,-M/2+.65,_/2-.65,.7)},default(p,M,_){ne(p,0,0,M*.5,_*.5,"#70607f"),oe(p,0,_/2-.8,Math.min(3.2,M*.45),E.fabric),me(p,0,0,1.6,.8,.45,E.woodLight,E.woodDark),re(p,-M/2+.65,-_/2+.65,.9)},outside(p,M,_,w){let A=`${w&&w.id||""} ${w&&w.name||""}`;if(/tree|槐|树|yard|院/.test(A)){let D=-M*.18,te=-_*.06;j(p,.34,.46,2.8,"#6b4a36",D,0,te,12,{rough:.95}),j(p,.16,.24,1,"#5b3f2e",D+.42,2,te+.12,10,{rough:.95,rz:-.55});let se=x(E.green,.92),xe=x("#4d7c52",.92);for(let Le=0;Le<8;Le++){let He=Le/8*Math.PI*2,yt=new ft(new qn(.78+Le%2*.2,12,9),Le%2?se:xe);yt.position.set(D+Math.cos(He)*.8,3.15+Le%3*.32,te+Math.sin(He)*.72),yt.scale.set(1.25,.72,1.15),yt.castShadow=!0,p.add(yt)}j(p,.7,.7,.16,"#b8ad9c",D,0,te,20,{rough:.95});let be=M*.2,Oe=_*.1;R(p,2.1,.12,.55,E.woodLight,be,.42,Oe,{rough:.8}),R(p,.14,.42,.5,"#7d766c",be-.78,0,Oe),R(p,.14,.42,.5,"#7d766c",be+.78,0,Oe),j(p,.05,.06,2.4,"#3c424a",M*.38,0,-_*.34,8),Y(p,.15,"#fff0b8",M*.38,2.52,-_*.34,{rough:.3,material:x("#fff0b8",.35,0,{emissive:"#ffd98a",emissiveIntensity:.6})}),re(p,-M/2+.55,_/2-.55,.75),re(p,M/2-.55,_/2-.55,.65);return}let V=(D,te,se,xe)=>{let be=K(p,D,te,se);me(be,0,0,2,.9,.76,E.woodLight,E.woodDark),R(be,2.15,.08,1.05,xe,0,1.82,0,{rough:.85}),R(be,2.15,.08,.05,xe,0,1.82,.5,{rough:.85});for(let Le of[-.95,.95])R(be,.06,1.85,.06,E.metal,Le,0,.36);for(let Le=0;Le<3;Le++)R(be,.36,.22,.3,["#c96f5c","#d8a657","#7f9f6a"][Le],-.55+Le*.55,.84,0,{rough:.8});let Oe=Y(be,.1,"#ffe3a3",0,1.62,-.28,{rough:.25,material:x("#ffe3a3",.3,0,{emissive:"#ffbe66",emissiveIntensity:.75})});Oe.castShadow=!1};V(-M*.22,-_*.18,.12,"#b4584a"),V(M*.22,_*.12,-.14,"#4f7a86"),R(p,.8,.45,.6,"#9a7b58",0,0,_*.2,{rough:.9}),R(p,.86,.06,.66,"#d4b483",0,.45,_*.2,{rough:.85});for(let D of[-M*.4,M*.4])j(p,.04,.05,2.2,"#3c424a",D,0,-_*.36,8),Y(p,.12,"#ffe3a3",D,2.32,-_*.36,{rough:.3,material:x("#ffe3a3",.3,0,{emissive:"#ffbe66",emissiveIntensity:.7})});re(p,-M/2+.5,_/2-.5,.6)}},we=new dt;F.add(we);let Ce=new dt;F.add(Ce);let De=[],qe=x(E.wall,.92),st=x(E.wallBase,.86),it=x("#6d513d",.72),Fe={open:x("#c49b6b",.7),ajar:x("#bd9062",.7),half:x("#b78a5c",.7),closed:x("#ad8054",.7),locked:x("#a7575d",.7)},nt=.13,$e=2.9,wt=s,ve={wx:()=>0,wz:()=>0,rawById:new Map,obstacles:new Map,maxFloor:1},tt=null,gt=[];function Li(p){return!!(p&&(p.scene==="hall"||p.id==="hall"||p.id==="backporch"))}function sn(p){let M=p.slice().sort((w,A)=>w[0]-A[0]),_=[];for(let[w,A]of M){let k=_[_.length-1];k&&w<=k[1]+.01?k[1]=Math.max(k[1],A):_.push([w,A])}return _}function mi(p,M){let _=p.map(w=>w.slice());for(let[w,A]of M){let k=[];for(let[V,D]of _){if(A<=V||w>=D){k.push([V,D]);continue}w>V&&k.push([V,w]),A<D&&k.push([A,D])}_=k}return _.filter(([w,A])=>A-w>.5)}function pi(p){if(!p)return;let M=p.children.slice();for(let _ of M)p.remove(_),_.traverse(w=>{(w.isMesh||w.isLine||w.isSprite)&&w.geometry&&w.geometry.dispose()})}function an(p,M){let _=M.get(p.a),w=M.get(p.b);if(!_||!w)return null;let A=_.x,k=_.x+_.w,V=_.y,D=_.y+_.h,te=w.x,se=w.x+w.w,xe=w.y,be=w.y+w.h,Oe=Math.min(k,se)-Math.max(A,te),Le=Math.min(D,be)-Math.max(V,xe);if(Oe>2){let He=Li(_)?_:Li(w)?w:null;if(He){let xt=Li(_)?w:_,Ft=Math.max(xt.x,He.x),Kt=Math.min(xt.x+xt.w,He.x+He.w),ct=(Ft+Kt)/2;return{orient:"h",fixed:_.y<w.y?(_.y+_.h+w.y)/2:(w.y+w.h+_.y)/2,pos:ct}}let yt=Math.max(A,te)+Oe/2;return{orient:"h",fixed:_.y<w.y?(D+xe)/2:(be+V)/2,pos:yt}}if(Le>2){let He=Math.max(V,xe)+Le/2;return{orient:"v",fixed:_.x<w.x?(k+te)/2:(se+A)/2,pos:He}}return null}function Z(p,M){for(pi(we),gt=[];De.length;){let ie=De.pop();ie&&ie.parentNode&&ie.parentNode.removeChild(ie)}if(!Array.isArray(p)||!p.length){ve={wx:()=>0,wz:()=>0,rawById:new Map,obstacles:new Map};return}let _=p.map(ie=>{let Ze=ie.renderFloor!=null?ie.renderFloor:ie.floor;return{...ie,floor:Math.max(1,Math.round(Number(Ze)||1))}}),w=new Map(_.map(ie=>[ie.id,ie])),A=Math.min(..._.map(ie=>ie.x)),k=Math.max(..._.map(ie=>ie.x+ie.w)),V=Math.min(..._.map(ie=>ie.y)),D=Math.max(..._.map(ie=>ie.y+ie.h)),te=(A+k)/2,se=(V+D)/2,xe=ie=>(ie-te)*rn,be=ie=>(ie-se)*rn,Oe=Math.max(1,..._.map(ie=>Math.max(1,Math.round(Number(ie.floor)||1))));ve={wx:xe,wz:be,rawById:w,CX:te,CY:se,minPx:A,maxPx:k,minPy:V,maxPy:D,obstacles:new Map,maxFloor:Oe};let Le=_.map(ie=>{let Ze=Math.max(1,Math.round(Number(ie.floor)||1));return{...ie,floor:Ze,floorY:(Ze-1)*$e,x0:xe(ie.x),z0:be(ie.y),w:ie.w*rn,d:ie.h*rn,cx:xe(ie.x+ie.w/2),cz:be(ie.y+ie.h/2)}}),He=new Map;for(let ie of Le){let Ze=new dt;Ze.position.set(ie.cx,ie.floorY,ie.cz),we.add(Ze);let zt=R(Ze,ie.w,.1,ie.d,"#000",0,-.1,0,{material:O(ie),cast:!1});zt.receiveShadow=!0;let Ht=x("#b9ad9b",.9);R(Ze,ie.w,.06,.03,"#000",0,0,-ie.d/2+.015,{material:Ht,cast:!1}),R(Ze,ie.w,.06,.03,"#000",0,0,ie.d/2-.015,{material:Ht,cast:!1}),R(Ze,.03,.06,ie.d,"#000",-ie.w/2+.015,0,0,{material:Ht,cast:!1}),R(Ze,.03,.06,ie.d,"#000",ie.w/2-.015,0,0,{material:Ht,cast:!1});let At=ue[qa(ie)]||ue.default;try{At(Ze,ie.w,ie.d,ie)}catch(jt){console.warn("[map3d] \u5BB6\u5177\u914D\u65B9\u5931\u8D25",ie.scene,jt),ue.default(Ze,ie.w,ie.d,ie)}let Gt=[];Ze.updateMatrixWorld(!0);let di=ie.cx-ie.w/2,Kn=ie.cz-ie.d/2;for(let jt of Ze.children){if(!jt)continue;let ai=new ii().setFromObject(jt);if(!Number.isFinite(ai.min.x)||!Number.isFinite(ai.max.x)||ai.max.y-ai.min.y<.2||ai.min.y-ie.floorY>.35)continue;let Js=Math.max(0,Math.min(1,(ai.min.x-di)/ie.w)),Qs=Math.max(0,Math.min(1,(ai.max.x-di)/ie.w)),cn=Math.max(0,Math.min(1,(ai.min.z-Kn)/ie.d)),Lr=Math.max(0,Math.min(1,(ai.max.z-Kn)/ie.d));Qs-Js<.018||Lr-cn<.025||Gt.push({x0:Js,y0:cn,x1:Qs,y1:Lr})}He.set(ie.id,Gt);let kn=(jt,ai,Hd)=>{if(!jt)return;let Js=Math.max(.03,Math.min(.97,Number(jt.rx))),Qs=Math.max(.05,Math.min(.95,Number(jt.ry)));if(!Number.isFinite(Js)||!Number.isFinite(Qs))return;let cn=new dt;cn.position.set((Js-.5)*ie.w,.03,(Qs-.5)*ie.d),cn.userData.pointKind=Hd,cn.userData.pointLabel=jt.label||"";let Lr=x(ai,.45,.1,{emissive:ai,emissiveIntensity:.55}),Gd=new ft(new wn(.17,.17,.025,18),Lr);Gd.receiveShadow=!1,cn.add(Gd);let Ql=new ft(new Pa(.2,.022,6,20),Lr);Ql.rotation.x=Math.PI/2,Ql.position.y=.018,cn.add(Ql);let Wd=new ft(new wn(.028,.04,.34,8),Lr);Wd.position.y=.18,cn.add(Wd);let jd=new ft(new qn(.085,10,8),Lr);jd.position.y=.4,cn.add(jd),Ze.add(cn)};for(let jt of ie.ntrPoints||[])kn(jt,"#ff3347","ntr");for(let jt of ie.bystanderPoints||[])kn(jt,"#2f8cff","bystander")}ve.obstacles=He;let yt=new Map,Pt=new Map;for(let ie of _){if(qa(ie)==="outside")continue;let Ze=Math.max(1,Math.round(Number(ie.floor)||1));for(let[zt,Ht,At]of[[ie.y,ie.x,ie.x+ie.w],[ie.y+ie.h,ie.x,ie.x+ie.w]]){let Gt=`${Ze}|${Number(zt).toFixed(2)}`;yt.has(Gt)||yt.set(Gt,[]),yt.get(Gt).push([Ht,At])}for(let[zt,Ht,At]of[[ie.x,ie.y,ie.y+ie.h],[ie.x+ie.w,ie.y,ie.y+ie.h]]){let Gt=`${Ze}|${Number(zt).toFixed(2)}`;Pt.has(Gt)||Pt.set(Gt,[]),Pt.get(Gt).push([Ht,At])}}let xt=[],Ft=new Map,Kt=new Map;for(let ie of Array.isArray(M)?M:[]){let Ze=an(ie,w);if(!Ze)continue;let zt=w.get(ie.a),Ht=w.get(ie.b),At=Math.max(1,Math.round(Number(zt&&zt.floor)||1)),Gt=Math.max(1,Math.round(Number(Ht&&Ht.floor)||1));if(At!==Gt)continue;let di=At,Kn=15,kn={...ie,...Ze,halfPx:Kn,floor:di};xt.push(kn);let jt=Ze.orient==="h"?Ft:Kt,ai=`${di}|${Number(Ze.fixed).toFixed(2)}`;jt.has(ai)||jt.set(ai,[]),jt.get(ai).push([Ze.pos-Kn,Ze.pos+Kn])}let ct=[];for(let[ie,Ze]of yt.entries()){let zt=Ft.get(ie)||[],[Ht,At]=ie.split("|");for(let[Gt,di]of mi(sn(Ze),sn(zt)))ct.push({orient:"h",floor:Number(Ht),fixed:Number(At),a:Gt,b:di})}for(let[ie,Ze]of Pt.entries()){let zt=Kt.get(ie)||[],[Ht,At]=ie.split("|");for(let[Gt,di]of mi(sn(Ze),sn(zt)))ct.push({orient:"v",floor:Number(Ht),fixed:Number(At),a:Gt,b:di})}let ht=wt;for(let ie of ct){let Ze=(ie.b-ie.a)*rn;if(Ze<=.01)continue;let zt=(Math.max(1,ie.floor)-1)*$e;if(ie.orient==="h"){let Ht=(xe(ie.a)+xe(ie.b))/2,At=be(ie.fixed);gt.push(R(we,Ze,ht,nt,"#000",Ht,zt,At,{material:qe})),R(we,Ze,.07,nt+.03,"#000",Ht,zt+ht-.035,At,{material:st})}else{let Ht=xe(ie.fixed),At=(be(ie.a)+be(ie.b))/2;gt.push(R(we,nt,ht,Ze,"#000",Ht,zt,At,{material:qe})),R(we,nt+.03,.07,Ze,"#000",Ht,zt+ht-.035,At,{material:st})}}let vt=30*rn;for(let ie of xt){let Ze=ie.orient==="h"?xe(ie.pos):xe(ie.fixed),zt=ie.orient==="h"?be(ie.fixed):be(ie.pos),Ht=(Math.max(1,ie.floor)-1)*$e,At=new dt;At.position.set(Ze,Ht,zt),ie.orient==="v"&&(At.rotation.y=Math.PI/2);let Gt=Math.min(ht+.02,2.12),di=.075;R(At,di,Gt,nt+.06,"#000",-vt/2-di/2,0,0,{material:it}),R(At,di,Gt,nt+.06,"#000",vt/2+di/2,0,0,{material:it}),ht>2&&R(At,vt+di*2,di,nt+.06,"#000",0,Gt-di,0,{material:it});let Kn=Math.max(.25,Math.min(Gt-.08,2)),kn=ie.state||"closed",jt=new dt;jt.position.set(-vt/2,0,0);let ai=kn==="open"?-1.32:kn==="ajar"?-.62:kn==="half"?1.05:0;jt.rotation.y=ai,R(jt,vt-.04,Kn,.045,"#000",(vt-.04)/2,.02,0,{material:Fe[kn]||Fe.closed}),Y(jt,.045,E.metal,vt-.18,1,.04,{rough:.3,metal:.7}),At.add(jt),we.add(At)}wr="",Vi(!1)}let Ii=.18,Pn=.96,Ot=32,_t={theta:Ii,elev:Pn,radius:12,target:new T(0,.78,0)},Ve={on:!1,yaw:0,pitch:-.04,inited:!1,fov:58},Ln=Math.PI/180,Ni={enabled:!0,defaultMode:"auto",smooth:5,hideOtherRoomTags:!0,boundsPad:.3,minCamAboveFloor:.55,wallClearance:.25,avoidWalls:!0,closeup:{dist:2.15,height:1.62,lookHeight:1.22,yawDeg:28,fov:38,sitHeight:1.42,sitLookHeight:.86},pair:{dist:2.35,height:1.42,lookHeight:1.12,yawDeg:28,fov:36},room:{distScale:1.15,elevDeg:38,thetaDeg:10,fov:36}},Sr=p=>{let M=p&&typeof p=="object"?p:{},_=A=>({...Ni[A],...M[A]&&typeof M[A]=="object"?M[A]:{}}),w=(A,k,V,D)=>{let te=Number(M[A]);return Number.isFinite(te)?Math.max(V,Math.min(D,te)):k};return{enabled:M.enabled!==!1,defaultMode:["auto","closeup","pair","room","fp"].includes(String(M.defaultMode))?String(M.defaultMode):Ni.defaultMode,smooth:Math.max(.5,Math.min(30,Number(M.smooth)||Ni.smooth)),hideOtherRoomTags:M.hideOtherRoomTags!==!1,boundsPad:w("boundsPad",Ni.boundsPad,.05,1.2),minCamAboveFloor:w("minCamAboveFloor",Ni.minCamAboveFloor,.2,2.5),wallClearance:w("wallClearance",Ni.wallClearance,.05,1),avoidWalls:M.avoidWalls!==!1,closeup:_("closeup"),pair:_("pair"),room:_("room")}},Zt=Sr(t.playback&&t.playback.stageCamera),ae={on:!1,mode:Zt.defaultMode,curMode:"closeup",focusName:"",curFocusName:"",curRoomId:"",curSpeaker:"",yawOffset:0,pitchOffset:0,distScale:1,inited:!1,fov:38,pos:new T,look:new T};function fi(){if(a)try{a.classList.toggle("is-stage-cam",!!ae.on)}catch{}}let Bt=640,hi=420,wr="",Yt=null;function ui(){for(let p of J.values())if(p.group.visible&&p.actor&&p.actor.self)return p;return null}function In(){let p=Ve.on?.05:.1,M=Ve.on?Ve.fov:Ot;(u.near!==p||u.fov!==M)&&(u.near=p,u.fov=M,u.updateProjectionMatrix())}function Wt(){if(Ve.on){let M=ui();if(M){let _=M.group.position;Ve.inited||(Ve.yaw=M.group.rotation.y,Ve.pitch=-.04,Ve.inited=!0),In();let w=_.y+1.48;u.position.set(_.x,w,_.z);let A=Math.cos(Ve.pitch);u.lookAt(_.x+Math.sin(Ve.yaw)*A,w+Math.sin(Ve.pitch),_.z+Math.cos(Ve.yaw)*A);return}}In();let p=Math.cos(_t.elev);u.position.set(_t.target.x+_t.radius*p*Math.sin(_t.theta),_t.target.y+_t.radius*Math.sin(_t.elev),_t.target.z+_t.radius*p*Math.cos(_t.theta)),u.lookAt(_t.target)}function Vi(){if(!ve||!Number.isFinite(ve.minPx)){Wt();return}let p=Math.max(.5,Bt/Math.max(1,hi)),M=We.degToRad(u.fov),_=2*Math.atan(Math.tan(M/2)*p),w=Math.max(1,(ve.maxPx-ve.minPx)*rn),A=Math.max(1,(ve.maxPy-ve.minPy)*rn),k=(Math.max(1,ve.maxFloor||1)-1)*$e+wt,V=(A*Math.sin(_t.elev)+k*Math.cos(_t.elev)+.9)/2+.55,D=w/2+.75,te=Math.max(V/Math.tan(M/2),D/Math.tan(_/2));_t.radius=Math.max(6.5,Math.min(72,te*1.02+1)),_t.target.set(0,k*.42,0),wr=`${Bt}x${hi}|${w.toFixed(1)}x${A.toFixed(1)}|${k.toFixed(2)}`,Wt()}let gi=c.domElement;gi.style.touchAction="none",gi.addEventListener("pointerdown",p=>{if(!(p.button!==0&&p.pointerType==="mouse")){Yt={id:p.pointerId,x:p.clientX,y:p.clientY,theta:_t.theta,elev:_t.elev,fpYaw:Ve.yaw,fpPitch:Ve.pitch,stageYaw:ae.yawOffset,stagePitch:ae.pitchOffset};try{gi.setPointerCapture(p.pointerId)}catch{}}}),gi.addEventListener("pointermove",p=>{if(!Yt||Yt.id!==p.pointerId)return;if(p.pointerType==="mouse"&&p.buttons===0){Yt=null;return}let M=p.clientX-Yt.x,_=p.clientY-Yt.y;if(Ve.on)Ve.yaw=Yt.fpYaw-M*.006,Ve.pitch=Math.max(-1.15,Math.min(1.15,Yt.fpPitch-_*.004));else if(ae.on){ae.yawOffset=(Yt.stageYaw||0)-M*.0065,ae.pitchOffset=Math.max(-.8,Math.min(1.2,(Yt.stagePitch||0)-_*.0035)),Wi(0,!0);return}else _t.theta=Yt.theta-M*.008,_t.elev=Math.max(.34,Math.min(1.25,Yt.elev+_*.006));Wt()});let I=p=>{Yt&&Yt.id===p.pointerId&&(Yt=null)};gi.addEventListener("pointerup",I),gi.addEventListener("pointercancel",I),window.addEventListener("pointerup",I),window.addEventListener("pointercancel",I);let $=()=>{Yt=null};window.addEventListener("blur",$),gi.addEventListener("wheel",p=>{if(p.preventDefault(),Ve.on){Ve.fov=Math.max(42,Math.min(78,Ve.fov*(p.deltaY>0?1.05:.95))),Wt();return}if(ae.on){ae.distScale=Math.max(.5,Math.min(2.4,ae.distScale*(p.deltaY>0?1.08:.92))),Wi(0,!0);return}_t.radius=Math.max(5,Math.min(60,_t.radius*(1+(p.deltaY>0?.09:-.09)))),Wt()},{passive:!1}),gi.addEventListener("dblclick",()=>{if(Ve.on){Ve.inited=!1,Ve.pitch=-.04,Wt();return}if(ae.on){ae.yawOffset=0,ae.pitchOffset=0,ae.distScale=1,Wi(0,!0);return}_t.theta=Ii,_t.elev=Pn,Vi()});let J=new Map,le=[],Q="",ge=[],Re=t.avatarMode==="simple"?"simple":"vrm",Ue=null,ye=null,Ke=null,Je=0;function je(p,M){let _=document.createElement("div");_.className="mari-hm3d-tag";let w=document.createElement("b");w.textContent=p,w.style.borderColor=M||"#ffd0e2";let A=document.createElement("span");return A.className="mari-hm3d-bubble",A.style.display="none",_.append(A,w),{root:_,nm:w,bubble:A}}function ot(p){let M=document.createElement("div");return M.className="mari-hm3d-roomtag",M.textContent=p,M}function Dt(){if(o)for(let{el:p}of le)p.parentNode!==o&&o.appendChild(p)}function Ct(p){let M=new dt;Ce.add(M);let _=new dt;_.scale.setScalar(.9),M.add(_);for(let te of[-.13,.13])j(_,.085,.1,.62,"#3d4250",te,.02,0,10,{rough:.85}),R(_,.22,.09,.32,"#2c3039",te,.02,-.04);j(_,.27,.24,.62,p.color,0,.62,0,18,{rough:.88}).scale.set(1,1,.78);for(let te of[-.33,.33]){let se=j(_,.075,.07,.56,p.color,te,.68,0,10,{rough:.88});se.rotation.z=te<0?.15:-.15}Y(_,.24,E.skin,0,1.52,0,{rough:.72}).scale.set(.95,1.02,.95);let k=new ft(new qn(.255,16,12,0,Math.PI*2,0,Math.PI*.58),x(p.hair||E.hair,.88));k.position.set(0,1.55,.01),k.rotation.x=-.12,k.castShadow=!0,_.add(k);let V=new ft(new Ca(.34,.43,32),new yi({color:p.color,transparent:!0,opacity:.65,side:Ji,depthWrite:!1}));V.rotation.x=-Math.PI/2,V.position.y=.025,M.add(V);let D=je(p.name,p.color);return o&&o.appendChild(D.root),{name:p.name,group:M,body:_,ring:V,dom:D,color:p.color,hair:p.hair,model:"",wantedModel:"",vrm:null,mixer:null,idleAction:null,engine:null,loaded:!1,loading:!1,loadingModel:"",offline:!1,error:"",pairRole:"",pairRoleFm:"",pairPose:"",pairActionKeyWanted:"",pairAction:null,soloState:"",soloAction:"",soloTimer:0,normalPose:null,targetX:NaN,targetZ:NaN,move:null,spotInited:!1,speech:"",headH:1.86,phase:Math.random()*Math.PI*2,actor:null}}function $t(p){if(p){if(p.soloTimer){try{clearTimeout(p.soloTimer)}catch{}p.soloTimer=0}if(p.engine){try{p.engine.dispose()}catch{}p.engine=null}if(p.mixer)try{p.mixer.stopAllAction()}catch{}if(p.vrm&&p.vrm.scene&&p.vrm.scene.parent&&p.vrm.scene.parent.remove(p.vrm.scene),p.vrm&&ci&&typeof ci.deepDispose=="function")try{ci.deepDispose(p.vrm.scene)}catch{}Ce.remove(p.group),p.dom&&p.dom.root.parentNode&&p.dom.root.parentNode.removeChild(p.dom.root)}}function It(p){let M=0;for(let _=0;_<String(p).length;_++)M=M*31+String(p).charCodeAt(_)|0;return Math.abs(M)}function ut(p,M,_,w,A){return(p||[]).some(k=>M>k.x0-w&&M<k.x1+w&&_>k.y0-A&&_<k.y1+A)}function si(p,M,_,w,A,k,V){let be=Math.max(.04,Math.min(.96,M)),Oe=Math.max(.055,Math.min(.945,_)),Le=Math.max(.5,k.w*rn),He=Math.max(.5,k.h*rn),yt=(ct,ht)=>(V||[]).some(vt=>Math.hypot((ct-vt.rx)*Le,(ht-vt.ry)*He)<.5),Pt=(ct,ht)=>ut(p,ct,ht,w,A)||yt(ct,ht);if(!Pt(be,Oe))return{rx:be,ry:Oe};let xt=null,Ft=(ct,ht,vt=1)=>{if(ct<.04||ct>.96||ht<.055||ht>.945||Pt(ct,ht))return;let ie=(ct-M)*Le,Ze=(ht-_)*He,zt=(ie*ie+Ze*Ze)*vt;(!xt||zt<xt.d)&&(xt={x:ct,y:ht,d:zt})};for(let ct of p){let ht=(ct.x1-ct.x0)*Le>(ct.y1-ct.y0)*He,vt=ht?1:.65,ie=ht?.65:1;Ft(ct.x0-w,Oe,vt),Ft(ct.x1+w,Oe,vt),Ft(be,ct.y0-A,ie),Ft(be,ct.y1+A,ie)}let Kt=28;for(let ct=.06;ct<=2.6&&!xt;ct+=.06)for(let ht=0;ht<Kt;ht++){let vt=ht/Kt*Math.PI*2;Ft(M+Math.cos(vt)*ct/Le,_+Math.sin(vt)*ct/He)}return xt?{rx:xt.x,ry:xt.y}:{rx:be,ry:Oe}}function Qt(p,M,_=0){tt||(tt=new ka),we.updateMatrixWorld(!0);let w=_+3.2;tt.set(new T(p,w,M),new T(0,-1,0)),tt.far=3.2;let A=tt.intersectObjects(we.children,!0);for(let k of A)if(k.point&&k.point.y>_+.2)return k.point.y+.02;return _}function rt(p,M){let _=ve.rawById&&ve.rawById.get(p.roomId);if(!_)return null;let w=Math.max(.5,_.w*rn),A=Math.max(.5,_.h*rn),k=ve.obstacles&&ve.obstacles.get(p.roomId)||[],V=.3/w,D=.3/A,te=String(p.pairPose||p.stageCue&&p.stageCue.pose||""),se=String(p.stageType||""),xe=["bed","sofa","chair"].includes(se)&&(te==="lie_close"||te==="sit_close"),be=Number(p.rx),Oe=Number(p.ry);Number.isFinite(be)||(be=.5),Number.isFinite(Oe)||(Oe=.7);let Le=null;if(xe)Le={rx:be,ry:Oe};else if(p.pairRole&&Array.isArray(ge)){let Ft=ge.filter(Kt=>Kt&&Kt.roomId===p.roomId&&Kt.pairRole);if(Ft.length>=2){let Kt=Ft.reduce((ie,Ze)=>ie+(Number(Ze.rx)||0),0)/Ft.length,ct=Ft.reduce((ie,Ze)=>ie+(Number(Ze.ry)||0),0)/Ft.length,ht=.028,vt=si(k,Kt,ct,V+ht,D,_,[]);be=vt.rx+(p.pairRole==="front"?ht:-ht),Oe=vt.ry,Le={rx:be,ry:Oe}}}Le||(Le=si(k,be,Oe,V,D,_,M)),be=Math.max(.03,Math.min(.97,Le.rx)),Oe=Math.max(.045,Math.min(.955,Le.ry));let He=ve.wx(_.x+be*_.w),yt=ve.wz(_.y+Oe*_.h),Pt=(Math.max(1,Math.round(Number(_.floor)||1))-1)*$e,xt=xe?Qt(He,yt,Pt):Pt;return{x:He,z:yt,y:xt,rx:be,ryN:Oe,ry:(p.faceUp?Math.PI:0)+(It(p.name)%7-3)*.055,headH:p.pairRole==="back"?2.18:1.86}}function Ye(p,M=!1){if(!p||!p.normalPose)return;let _=p.normalPose,w=ze&&(p===ze.fSlot||p===ze.mSlot)?ze:null;if(w&&w.anchor)p.move=null,p.spotInited=!0,p.targetX=w.anchor.x,p.targetZ=w.anchor.z,p.group.position.set(w.anchor.x,w.anchor.y||0,w.anchor.z),p.group.rotation.y=Number.isFinite(w.anchor.ry)?w.anchor.ry:0,p.headH=w.headH||1.86;else{p.headH=_.headH,p.group.rotation.y=_.ry;let A=Number.isFinite(_.y)?_.y:0;if(M||!p.spotInited||!Number.isFinite(p.targetX))p.group.position.set(_.x,A,_.z),p.targetX=_.x,p.targetZ=_.z,p.spotInited=!0,p.move=null;else if(Math.abs(p.targetX-_.x)>.015||Math.abs(p.targetZ-_.z)>.015||Math.abs(p.group.position.y-A)>.02){let k=p.group.position,V=ye?Number(ye.moveMs)||1500:720;p.move={sx:k.x,sz:k.z,sy:k.y,tx:_.x,tz:_.z,ty:A,t0:performance.now(),dur:V},p.targetX=_.x,p.targetZ=_.z}}}function Mi(p,M,_={}){ge=Array.isArray(p)?p:[],Re=M==="simple"?"simple":"vrm";let w=new Map(ge.map(k=>[k.name,k]));for(let[k,V]of J)w.has(k)||(V.group.visible=!1,V.dom.root.style.display="none");let A=[];for(let k of ge){if(!(ve.rawById&&ve.rawById.get(k.roomId)))continue;let D=J.get(k.name);D||(D=Ct(k),J.set(k.name,D)),D.actor=k,D.pairRole=k.pairRole||"",D.pairRoleFm=k.pairFm||"",D.pairPose=k.pairPose||"",D.pairActionKeyWanted=k.pairAction||"";let te=rt(k,k.pairRole?[]:A);te&&(A.push({rx:te.rx,ry:te.ryN}),D.normalPose=te,Ye(D,!!_.snap)),D.group.visible=!0,D.dom.root.style.display="",D.dom.nm.textContent=k.name,D.dom.nm.style.borderColor=k.color||"#ffd0e2",D.ring.material.color.set(k.color||"#c97890");let se=String(k.speech||"").trim();if(D.speech=se,se?(D.dom.bubble.textContent=se,D.dom.bubble.style.display=""):D.dom.bubble.style.display="none",Re==="vrm"){if(D.vrm&&D.wantedModel&&D.wantedModel!==k.model){if(ze&&(ze.fSlot===D||ze.mSlot===D)&&Ja(),D.soloTimer){try{clearTimeout(D.soloTimer)}catch{}D.soloTimer=0}if(D.engine){try{D.engine.dispose()}catch{}D.engine=null}if(D.group.remove(D.vrm.scene),ci&&typeof ci.deepDispose=="function")try{ci.deepDispose(D.vrm.scene)}catch{}D.vrm=null,D.mixer=null,D.idleAction=null,D.loaded=!1,D.model="",D.offline=!1,D._soloState="",D._soloAction=""}D.wantedModel=k.model,D.vrm&&(D.vrm.scene.visible=!0),D.body.visible=!D.loaded,D.wantedModel&&!D.loaded&&!D.loading&&!D.offline&&Id(D)}else D.body.visible=!0,D.vrm&&(D.vrm.scene.visible=!1),D.wantedModel=""}Dt(),Re==="simple"?bt(`\u7B80\u6613\u5C0F\u4EBA \xB7 ${ge.length} \u4EBA\uFF08\u7F16\u8F91\u5730\u56FE\u63A7\u4EF6\u53EF\u5207 VRM\uFF09`):(Cr(),ql(),Xl())}let Nn=null,on=null,zi=null,Tr=new Map,ze=null,Er=0,ki=null,js=!1,Ar=!1,Hi=[],Xs=!1,lt="",Za="";function bt(p,M="normal"){lt=p,Za=M;try{l(p,M)}catch{}}function vn(){Nn||(Nn=new Yr,Nn.register(p=>new qf(p))),on||(on=new Yr,on.register(p=>new Hl(p)))}function $a(p){let M=new Map;if(p.traverse(w=>{let A=w.name||"";if(/_Tongue(_\d+)?$/i.test(A)){w.visible=!1;return}let k=A.match(/(?:^|[_\s])Outfit(\d*)(_\d+)?$/i);if(k){let V=k[1]?parseInt(k[1],10):0;M.has(V)||M.set(V,[]),M.get(V).push(w)}}),M.size<=1)return;Array.from(M.keys()).sort((w,A)=>w-A).forEach((w,A)=>{A>0&&M.get(w).forEach(k=>{k.visible=!1})})}function Rr(p){let M=/silhouette|shadowcast/i,_=/mnpb/i;p.traverse(w=>{if(!w.isMesh||!w.material)return;let A=Array.isArray(w.material)?w.material:[w.material];if(A.some(k=>k&&M.test(k.name||""))){w.visible=!1;return}for(let k of A)k&&(_.test(k.name||"")&&(k.map=null,k.color&&k.color.setHex(15845041)),k.map&&k.map.colorSpace!==Xt&&(k.map.colorSpace=Xt,k.map.needsUpdate=!0),k.needsUpdate=!0);w.castShadow=!0})}function qs(p){p.updateMatrixWorld(!0);let M=new ii().setFromObject(p),_=new T;M.getSize(_),_.y&&(_.y<1.15||_.y>2.25)&&(p.scale.multiplyScalar(1.58/_.y),p.updateMatrixWorld(!0));let w=new ii().setFromObject(p);return(w.min.y<-.03||w.min.y>.03)&&(p.position.y-=w.min.y),_.y||1.6}function Vt(p,M){if(!M)return null;let _=p&&p.humanoid;if(!_)return M;let w=new Set,A=[];try{A=Object.keys(_.rawHumanBones||{})}catch{}A.length||(A=["hips","spine","chest","upperChest","neck","head","leftUpperArm","leftLowerArm","leftHand","rightUpperArm","rightLowerArm","rightHand","leftUpperLeg","leftLowerLeg","leftFoot","rightUpperLeg","rightLowerLeg","rightFoot"]);for(let k of A){let V=null;try{V=_.getNormalizedBoneNode(k)}catch{}V&&(w.add(V.name+".quaternion"),w.add(V.name+".position"))}return M.tracks=M.tracks.filter(k=>w.has(k.name)),M}function yn(p,M){if(!M||!p||!p.humanoid)return M;let _=null;try{_=p.humanoid.getNormalizedBoneNode("head")}catch{}let w=_?_.name+".quaternion":"";if(!w||M.tracks.some(se=>se.name===w))return M;let A=Math.max(1,M.duration||4),k=Math.max(12,Math.round(A*12)),V=Math.PI/180,D=[],te=[];for(let se=0;se<=k;se++){let xe=A*se/k,be=xe/A*Math.PI*2,Oe=new Ut(Math.sin(be+1.4)*1.2*V,Math.sin(be*.5)*1*V,Math.sin(be*.5+.4)*.8*V,"XYZ"),Le=new Me().setFromEuler(Oe);D.push(xe),te.push(Le.x,Le.y,Le.z,Le.w)}M.tracks.push(new Bi(w,D,te));try{M.resetDuration()}catch{}return M}async function Ys(){if(zi!==null)return zi;let p=await on.loadAsync(i+"/models/vrm/"+encodeURIComponent(n)),M=p.userData&&p.userData.vrmAnimations;return zi=M&&M[0]?M[0]:null,zi}async function Gi(p,M){vn();let _=i+"/models/vrm/"+encodeURIComponent(M),w=await Nn.loadAsync(_),A=w&&w.userData&&w.userData.vrm;if(!A)throw new Error("\u4E0D\u662F\u6709\u6548\u7684 VRM \u6587\u4EF6");try{ci.removeUnnecessaryVertices(w.scene)}catch{}try{ci.combineSkeletons(w.scene)}catch{}try{let V=A.meta&&String(A.meta.metaVersion)==="0";A.scene.rotation.y=V?Math.PI:0}catch{A.scene.rotation.y=Math.PI}if($a(A.scene),Rr(A.scene),qs(A.scene),A.lookAt)try{A.lookAt.target=u}catch{}p.vrm=A,p.model=M,p.mixer=new xl(A.scene);let k=!1;try{let V=new Wl(A),D={};for(let[se,xe]of Object.entries(Cd))D[se]={...xe,clip:bg(xe,i,n)||void 0};V.defineStates(D);let te={};for(let[se,xe]of Object.entries(jl))te[se]={...xe,clip:Sg(xe,i)||void 0};V.defineActions(te),p.engine=V,k=!0,await V.setBaseState("idle",{transitionMs:0}),V.update(.016)}catch(V){console.warn("[map3d] \u6F14\u5458\u53F0\u5F15\u64CE\u521D\u59CB\u5316\u5931\u8D25\uFF0C\u56DE\u9000\u9759\u6001\u7AD9\u59FF",V),p.engine=null}if(!k)try{let V=await Ys();if(V){let D=Xa(V,A);if(D=Vt(A,D),D=yn(A,D),D&&D.tracks.length){let te=p.mixer.clipAction(D);te.setLoop(xu,1/0),te.play(),p.idleAction=te}}}catch(V){console.warn("[map3d] \u5F85\u673A VRMA \u52A0\u8F7D\u5931\u8D25\uFF0C\u4F7F\u7528\u9759\u6001\u7AD9\u59FF",V)}p.group.add(A.scene),p.vrm.scene.visible=!0,p.body.visible=!1;try{let D=new ii().setFromObject(A.scene).getSize(new T);Number.isFinite(D.y)&&D.y>.6&&D.y<2.8&&(p.modelH=D.y)}catch{}return p.loaded=!0,p.loading=!1,p.offline=!1,p.error="",Xl(),p}function Ui(p){let M=String(p||"").replace(/^\/+/,"");return i+"/"+M.split("/").map(encodeURIComponent).join("/")}async function Ri(p){let M=String(p||"").replace(/^\/+/,"");if(!M)return null;if(Tr.has(M))return Tr.get(M);vn();let _=await on.loadAsync(Ui(M)),w=_&&_.userData&&_.userData.vrmAnimations,A=w&&w[0]?w[0]:null;return Tr.set(M,A),A}async function xn(p,M,_){let w=Gl[M];if(!w||!p||!p.vrm)return null;let A=_==="m"?w.file_m:w.file_f,k=await Ri(A);if(!k)return null;let V=Xa(k,p.vrm);return V=Vt(p.vrm,V),!V||!V.tracks.length?null:V}function kt(p,M){let _=`${p||""} ${M||""}`;return/lying|侧卧|躺|俯卧|趴|睡/.test(_)?.85:/sitting|kneel|跪|坐|蹲|cowgirl|骑乘/.test(_)?1.35:1.9}function Ka(p){if(!p||!p.pairAction)return;let M=p.pairAction;p.pairAction=null,p.pairActionKey="";try{M.fadeOut(.18)}catch{}if(setTimeout(()=>{try{M.stop()}catch{}},260),p.idleAction)try{p.idleAction.reset().setEffectiveWeight(1).fadeIn(.18).play()}catch{}p.soloState=""}function Ja(){if(Er++,ki=null,!ze)return;let p=ze;ze=null;for(let M of[p.fSlot,p.mSlot])M&&(Ka(M),Ye(M));Cr()}function Tg(){let p=new Map;for(let M of ge){if(!M||!M.pairAction||!M.pairRole||!M.pairFm||!Gl[M.pairAction])continue;let _=M.roomId+"|"+M.pairAction;p.has(_)||p.set(_,{action:M.pairAction});let w=p.get(_);w[M.pairFm==="m"?"m":"f"]=M.name}for(let[M,_]of p)if(_.f&&_.m&&_.f!==_.m)return{key:M+"|"+_.f+"|"+_.m,action:_.action,fName:_.f,mName:_.m};return null}function Pd(){if(!ze)return;let p=ze.fSlot&&ze.fSlot.normalPose,M=ze.mSlot&&ze.mSlot.normalPose;!p||!M||(ze.anchor={x:(p.x+M.x)/2,z:(p.z+M.z)/2,y:((p.y||0)+(M.y||0))/2,ry:0},Ye(ze.fSlot),Ye(ze.mSlot))}function Ld(p,M,_){if(!p||!p.mixer)return;if(p.pairAction){try{p.pairAction.stop()}catch{}p.pairAction=null}if(p.idleAction)try{p.idleAction.fadeOut(.2)}catch{}let w=p.mixer.clipAction(M);w.reset(),w.setLoop(xu,1/0),w.clampWhenFinished=!1,w.enabled=!0,w.setEffectiveWeight(1),w.fadeIn(.2),w.play(),p.pairAction=w,p.pairActionKey=_}async function Xl(){if(Jr)return;let p=Re==="vrm"?Tg():null;if(!p){ze&&Ja();return}if(ze&&ze.key===p.key&&ze.fSlot&&ze.mSlot){Pd();return}let M=J.get(p.fName),_=J.get(p.mName);if(ze&&ze.key!==p.key&&Ja(),!M||!_||!M.group.visible||!_.group.visible||!M.loaded||!_.loaded||!M.vrm||!_.vrm){ki=p;return}ki=p;let w=++Er;try{let[A,k]=await Promise.all([xn(M,p.action,"f"),xn(_,p.action,"m")]);if(Jr||w!==Er)return;if(!A||!k){console.warn("[map3d] \u53CC\u4EBA\u52A8\u4F5C\u52A0\u8F7D\u5931\u8D25",p.action,!!A,!!k);return}Ld(M,A,p.action),Ld(_,k,p.action);let V=Gl[p.action]||{};ze={key:p.key,action:p.action,label:String(V.label||p.action),fSlot:M,mSlot:_,fName:p.fName,mName:p.mName,anchor:null,headH:kt(p.action,V.label||"")},Pd(),Cr()}catch(A){console.warn("[map3d] \u53CC\u4EBA\u52A8\u4F5C\u52A0\u8F7D\u5F02\u5E38",p.action,A)}}function Eg(p,M){let _=p&&p.engine;if(!_)return;let w=p.actor||{},A=Cd[w.soloState]?w.soloState:"idle";if(p._soloState!==A){p._soloState=A;try{_.setBaseState(A,{transitionMs:320}).catch(()=>{})}catch{}}let k=jl[w.soloAction]?w.soloAction:"",V=String(w.soloActionToken||""),D=p._soloAction,te=String(p._soloActionToken||""),se=k?jl[k]||{}:{},xe=!!(k&&(w.soloLoop||se.loop)),be=!!(k&&V&&V!==te);if(D!==k||be||!!p._soloLoop!==xe){if(p._soloAction=k,p._soloActionToken=k?V:"",p._soloLoop=xe,p.soloTimer){try{clearTimeout(p.soloTimer)}catch{}p.soloTimer=0}if(D&&D!==k)try{_.stopOverlay(D,be?120:220)}catch{}if(k){try{_.playOverlay(k,{...be?{fadeIn:90}:{},...xe?{loop:!0}:{}}).catch(()=>{})}catch{}se.loop&&!xe&&(p.soloTimer=setTimeout(()=>{p.soloTimer=0;try{_.stopOverlay(k,320)}catch{}p._soloAction="",p._soloActionToken=""},9e3))}}else!k&&p._soloActionToken&&(p._soloActionToken="");p.speech?(_.setSpeaking(!0),_.setVoiceLevel(.55+.2*Math.sin(M*9+p.phase))):_.setSpeaking(!1)}function Ag(){if(Ve.on)for(let p of J.values())!p.actor||!p.actor.self||(p.vrm&&p.vrm.scene&&(p.vrm.scene.visible=!1),p.body&&(p.body.visible=!1),p.ring&&(p.ring.visible=!1))}function Rg(){for(let p of J.values())!p.actor||!p.actor.self||(p.ring&&(p.ring.visible=!0),p.vrm&&p.vrm.scene&&p.loaded&&(p.vrm.scene.visible=!0),p.body&&(p.body.visible=!p.loaded))}function Id(p){!p||Hi.includes(p)||(Hi.push(p),ql())}function Cr(){if(ye){let D=Math.max(1,ye.idx+1),te=ye.steps[ye.idx]||{};bt(`\u25B6 \u573A\u666F\u64AD\u653E ${D}/${ye.steps.length}${te.label?" \xB7 "+te.label:""}`,"ok");return}if(Re==="simple")return;if(!ge.length){bt("3D \u5730\u56FE\u53F0 \xB7 \u6682\u65E0\u767B\u573A\u89D2\u8272");return}let M=Array.from(J.values()).filter(D=>D.group.visible),_=M.length,w=M.filter(D=>D.loaded).length,A=M.filter(D=>D.loading).length,k=M.filter(D=>D.offline).length,V=M.filter(D=>D.error&&!D.loading&&!D.loaded).length;if(k>=_&&_>0)bt(`VRM \u670D\u52A1 ${i} \u79BB\u7EBF \xB7 \u6682\u7528\u7B80\u6613\u5C0F\u4EBA`,"err");else if(A)bt(`VRM \u52A0\u8F7D\u4E2D ${w}/${_}\u2026`);else if(w===_){let D=ze?` \xB7 \u53CC\u4EBA\u52A8\u4F5C\uFF1A${ze.label}`:"";bt(`VRM \u5C0F\u4EBA ${w}/${_} \u5DF2\u63A5\u5165 \xB7 \u5F85\u673A\u4E2D${D}`,"ok")}else w>0?bt(`VRM ${w}/${_} \u5DF2\u63A5\u5165${V?` \xB7 ${V} \u4E2A\u5931\u8D25\u7528\u7B80\u6613\u5C0F\u4EBA`:""}`,V?"err":"ok"):V?bt(`VRM \u52A0\u8F7D\u5931\u8D25\uFF08${V}/${_}\uFF09\xB7 \u6682\u7528\u7B80\u6613\u5C0F\u4EBA`,"err"):bt(`VRM \u5F85\u52A0\u8F7D ${w}/${_}`)}async function ql(){if(!Xs&&!(Re!=="vrm"||!Hi.length)){Xs=!0;try{if(!js){js=!0,bt(`\u8FDE\u63A5 VRM \u8D44\u6E90\u670D\u52A1 ${i}\u2026`);try{Ar=!!(await fetch(i+"/__health",{cache:"no-store"})).ok}catch{Ar=!1}if(!Ar){for(let p of Hi)p.offline=!0,p.error="\u8D44\u6E90\u670D\u52A1\u672A\u542F\u52A8",p.loading=!1;Hi=[],Cr();return}}for(;Hi.length;){let p=Hi.shift();if(!p||p.loaded||p.loading||p.offline||!p.wantedModel)continue;if(Re!=="vrm")break;p.loading=!0,p.loadingModel=p.wantedModel,p.error="";let M=Array.from(J.values()).filter(A=>A.group.visible),_=Math.max(1,M.length),w=M.filter(A=>A.loaded).length;bt(`VRM \u52A0\u8F7D\u4E2D\uFF1A${p.name}\uFF08${Math.min(_,w+1)}/${_}\uFF09\u2026`);try{await Gi(p,p.wantedModel)}catch(A){p.loading=!1,p.error=String(A&&A.message||A||"\u52A0\u8F7D\u5931\u8D25"),console.warn("[map3d] VRM \u52A0\u8F7D\u5931\u8D25",p.name,p.wantedModel,A)}Cr()}}finally{Xs=!1,Cr()}Hi.length&&ql()}}function Cg(){Ja(),ki=null;for(let p of Array.from(J.values())){if(p.vrm&&(p.group.remove(p.vrm.scene),ci&&typeof ci.deepDispose=="function"))try{ci.deepDispose(p.vrm.scene)}catch{}if(p.soloTimer){try{clearTimeout(p.soloTimer)}catch{}p.soloTimer=0}if(p._soloState="",p._soloAction="",p.engine){try{p.engine.dispose()}catch{}p.engine=null}p.vrm=null,p.mixer=null,p.idleAction=null,p.loaded=!1,p.loading=!1,p.loadingModel="",p.offline=!1,p.error="",p.model=""}if(zi=null,js=!1,Ar=!1,Hi=[],Re==="vrm")for(let p of J.values())p.group.visible&&p.wantedModel&&!p.offline&&Id(p)}let Zs=new T,Nd=0,Jr=!1,Pg=new yl;function kd(p,M,_){return Zs.set(p,M,_).project(u),Zs.z>1||Zs.z<-1?null:{x:(Zs.x*.5+.5)*Bt,y:(-Zs.y*.5+.5)*hi}}function Lg(){if(!o)return;let p=Bt<420,M=[];for(let _ of J.values()){if(_.actor&&_.actor.self&&Ve.on){_.dom.root.style.display="none";continue}if(!_.group.visible){_.dom.root.style.display="none";continue}if(ae.on&&Zt.hideOtherRoomTags&&ae.curRoomId&&_.actor&&_.actor.roomId!==ae.curRoomId){_.dom.root.style.display="none";continue}let w=ze&&(_===ze.fSlot||_===ze.mSlot),A=w?_.headH||1.6:Number(_.headH)||1.8,k=_.actor&&(_.actor.soloState==="sit"||_.actor.soloState==="lie")||_.pairPose==="sit_close"||_.pairPose==="lie_close"||w&&ze&&(ze.headH||1.8)<1.5,V=_.modelH?k?_.modelH*.78+.04:Math.max(A,_.modelH+.06):A,D=kd(_.group.position.x,_.group.position.y+V,_.group.position.z);if(!D||D.x<-30||D.x>Bt+30||D.y<-10||D.y>hi+30){_.dom.root.style.display="none";continue}_.dom.root.style.display="";let te=Bt>700?1.5:1,se=0,xe=0;ae.on||(_.pairRole==="front"?se=-15*te:_.pairRole==="back"&&(se=15*te,xe=-16*te));let be=D.x+se,Oe=D.y+xe;if(p){let Le=Math.max(16,(_.dom.nm.offsetWidth||22)+2),He=Math.max(8,(_.dom.nm.offsetHeight||10)+2);for(let yt=0;yt<8;yt++){let Pt=null;for(let xt of M)if(Math.abs(be-xt.x)<(Le+xt.w)/2&&Math.abs(Oe-xt.y)<(He+xt.h)/2){Pt=xt;break}if(!Pt)break;Oe=Pt.y-Pt.h/2-He/2-1}Oe=Math.max(He/2+4,Oe),M.push({x:be,y:Oe,w:Le,h:He})}_.dom.root.style.transform=`translate(-50%, -100%) translate(${be.toFixed(1)}px, ${Oe.toFixed(1)}px)`}for(let{el:_,room:w}of le){if(Ve.on||ae.on){_.style.display="none";continue}let A=ve.wx(w.x+w.w/2),k=ve.wz(w.y+w.h/2),V=w.renderFloor!=null?w.renderFloor:w.floor,D=(Math.max(1,Math.round(Number(V)||1))-1)*$e,te=kd(A,D+wt+1.15,k);if(!te){_.style.display="none";continue}_.style.display="",_.style.transform=`translate(-50%, -100%) translate(${te.x.toFixed(1)}px, ${te.y.toFixed(1)}px)`}}function Ud(){if(Jr||(Nd=requestAnimationFrame(Ud),!a||!c.domElement.isConnected))return;let p=Math.floor(a.clientWidth||0),M=Math.floor(a.clientHeight||0);if(p<8||M<8)return;let _=c.getPixelRatio(),w=Math.max(1,Math.floor(p*_)),A=Math.max(1,Math.floor(M*_));(p!==Bt||M!==hi||c.domElement.width!==w||c.domElement.height!==A)&&(Bt=p,hi=M,c.setSize(p,M,!1),u.aspect=p/Math.max(1,M),u.updateProjectionMatrix(),ae.on?Wi(0,!0):Ve.on||Vi());let k=Math.min(.05,Pg.getDelta());try{a.classList.toggle("is-compact",Bt<420)}catch{}let V=performance.now()*.001;for(let D of J.values()){let te=ze&&(D===ze.fSlot||D===ze.mSlot);if(D.engine&&D.loaded&&!te)Eg(D,V),D.engine.update(k);else if(D.mixer&&D.mixer.update(k),D.vrm)try{D.vrm.update(k)}catch{}if(D.move&&!te){let se=D.move,xe=Math.min(1,(performance.now()-se.t0)/Math.max(1,se.dur)),be=xe*xe*(3-2*xe);D.group.position.set(se.sx+(se.tx-se.sx)*be,(se.sy||0)+((se.ty||0)-(se.sy||0))*be,se.sz+(se.tz-se.sz)*be),xe>=1&&(D.move=null)}if(D.group.visible){let se=!!D.speech;D.ring.material.opacity=se?.55+.3*Math.sin(V*5.5+D.phase):.62;let xe=se?1.08+.03*Math.sin(V*7+D.phase):1;D.ring.scale.setScalar(xe)}}Ag(),Ve.on?Wt():ae.on&&Wi(k,!1),c.render(h,u),Lg()}function Ig(p,M){if(p&&(a=p,c.domElement.parentNode!==a&&a.appendChild(c.domElement)),M&&M!==o){o=M;for(let _ of J.values())_.dom&&_.dom.root.parentNode!==o&&o.appendChild(_.dom.root);Dt()}if(a){let _=Math.floor(a.clientWidth||0),w=Math.floor(a.clientHeight||0);if(_<8||w<8){Wt();return}let A=c.getPixelRatio();_!==Bt||w!==hi||c.domElement.width!==Math.max(1,Math.floor(_*A))||c.domElement.height!==Math.max(1,Math.floor(w*A))?(Bt=_,hi=w,c.setSize(Bt,hi,!1),u.aspect=Bt/Math.max(1,hi),u.updateProjectionMatrix(),ae.on?Wi(0,!0):Vi()):ae.on?Wi(0,!0):Wt()}fi()}function Yl(p){if(!p)return;Ue=p;let M=JSON.stringify({rooms:(p.displayRooms||[]).map(_=>[_.id,_.x,_.y,_.w,_.h,_.name||"",_.scene||"",_.floor||1]),doors:(p.doors||[]).map(_=>[_.a,_.b,_.state||""]),wallHeight:wt});if(M!==Dd&&(Dd=M,Z(p.displayRooms||[],p.doors||[])),o)for(let{el:_}of le)_.parentNode&&_.parentNode.removeChild(_);le.length=0;for(let _ of p.displayRooms||[]){let w=Math.max(1,Math.round(Number(_.floor)||1)),A=String(_.name||_.id).replace(/^二楼/,""),k=ot((w>1?"\u4E8C\u697C\xB7":"")+A);k.dataset.roomId=_.id,o&&o.appendChild(k),le.push({el:k,room:_})}Q=p.currentRoomId||"";for(let{el:_,room:w}of le)_.classList.toggle("current",w.id===Q);Mi(p.actors||[],t.avatarMode==="simple"?"simple":"vrm"),Xl()}let $s=null,Pr=0,Od=!1;function Ng(p){if(p){if(Ue=p,ye){Ke=p;return}if(!Od){Od=!0,Yl(p);return}$s=p,Pr&&clearTimeout(Pr),Pr=setTimeout(()=>{if(Pr=0,!Jr&&$s){let M=$s;$s=null,Yl(M)}},220)}}let Dd="";function Qa(p){Q=String(p||"");for(let{el:M,room:_}of le)M.classList.toggle("current",_.id===Q)}let ln=null,OM=new T,DM=new T;function Zl(p){if(!p)return null;for(let M of J.values())if(M.group.visible&&M.actor&&M.actor.name===p)return M;return null}function Fd(p){let M=[];for(let _ of J.values())_.group.visible&&_.actor&&(!p||_.actor.roomId===p)&&M.push(_);return M}function Bd(p,M=!1){let _=p||{},w=Array.isArray(_.actors)?_.actors:[],A=se=>se?Zl(String(se)):null,k=se=>String(se||"").split(/[、,，\s/]+/).map(xe=>xe.trim()).filter(Boolean).map(A).find(Boolean)||null,V=A(_.focusName)||A(_.speaker)||k(_.who);if(!V){let se=String(ae.curRoomId||Q||""),xe=Oe=>Oe&&Oe.actor&&(!se||String(Oe.actor.roomId)===se),be=w.find(Oe=>Oe&&Oe.soloAction&&Oe.soloAction!=="lookAround"&&A(Oe.name)&&xe(A(Oe.name)))||w.find(Oe=>Oe&&Oe.soloAction&&Oe.soloAction!=="lookAround"&&A(Oe.name));V=be?A(be.name):null}if(!V){for(let se of J.values())if(se.move&&se.actor){V=se;break}}V||(V=A(ae.focusName)||ui()),ae.curFocusName=V&&V.name||String(_.speaker||""),V&&V.actor&&V.actor.roomId?ae.curRoomId=String(V.actor.roomId):_.roomId&&(ae.curRoomId=String(_.roomId)),ae.curRoomId&&Qa(ae.curRoomId),_.speaker&&(ae.curSpeaker=String(_.speaker));let D="closeup",te=String(_.camera||"");return te&&te!=="auto"?D=te:ae.mode&&ae.mode!=="auto"?D=ae.mode:!!ze||w.some(xe=>xe.pairAction&&xe.pairRole)?D="pair":V?D="closeup":D="room",ae.curMode=D,D==="fp"?Ve.on||(ae.autoFp=!0,Mn(!0,{fromStage:!0})):ae.autoFp&&Ve.on&&(ae.autoFp=!1,Mn(!1)),M&&(ae.inited=!1),D}function Vd(p){let M=p&&ve.rawById?ve.rawById.get(String(p)):null;if(!M)return null;let _=Math.max(1,Math.round(Number(M.floor)||1)),w=ve.wx(M.x),A=ve.wx(M.x+M.w),k=ve.wz(M.y),V=ve.wz(M.y+M.h),D=Math.max(.5,A-w),te=Math.max(.5,V-k);return{x0:w,x1:A,z0:k,z1:V,w:D,d:te,cx:(w+A)/2,cz:(k+V)/2,floorY:(_-1)*$e,span:Math.max(D,te)}}function Qr(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)}function kg(p,M,_){if(ve.rawById)for(let w of ve.rawById.values()){let A=ve.wx(w.x),k=ve.wx(w.x+w.w),V=ve.wz(w.y),D=ve.wz(w.y+w.h);if(p>=A-.05&&p<=k+.05&&M>=V-.05&&M<=D+.05)return String(w.id)}return _||""}function $l(p,M,_={}){if(!p||!Qr(p.pos)||!Qr(p.look))return null;let w={pos:p.pos.clone(),look:p.look.clone(),fov:p.fov},A=_.roomMode?M:kg(w.look.x,w.look.z,M),k=Vd(A);if(!k)return w;let V=Zt.avoidWalls!==!1,D=Zt.boundsPad||.3,te=Math.min(D,k.w*.36),se=Math.min(D,k.d*.36),xe=Le=>{Le.x=Math.max(k.x0+te,Math.min(k.x1-te,Le.x)),Le.z=Math.max(k.z0+se,Math.min(k.z1-se,Le.z))};if(_.roomMode)return xe(w.pos),w.pos.y=Math.max(w.pos.y,k.floorY+Math.max(4.5,k.span*.85)),w;if(!V)return w;let be=k.floorY+Math.max(2.3,wt+.9),Oe=k.floorY+(Zt.minCamAboveFloor||.55);if(xe(w.pos),w.pos.y=Math.max(Oe,Math.min(be,w.pos.y)),w.pos.distanceTo(w.look)<.85){let Le=k.cx-w.look.x,He=k.cz-w.look.z,yt=Math.hypot(Le,He)||1;Le/=yt,He/=yt;let Pt=Math.max(1.1,w.pos.distanceTo(w.look));w.pos.set(w.look.x+Le*Pt,Math.max(Oe,Math.min(be,w.look.y+.45)),w.look.z+He*Pt),xe(w.pos),w.pos.y=Math.max(Oe,Math.min(be,w.pos.y))}try{if(gt.length){we.updateMatrixWorld(!0);let Le=w.pos.clone().sub(w.look),He=Le.length();if(He>.2){Le.divideScalar(He);let Pt=new ka(w.look,Le,.05,He).intersectObjects(gt,!1);if(Pt.length&&Pt[0].distance<He-.12){let xt=Math.max(.7,Pt[0].distance-(Zt.wallClearance||.25));w.pos.copy(w.look).addScaledVector(Le,xt),xe(w.pos),w.pos.y=Math.max(Oe,Math.min(be,w.pos.y))}}}}catch{}return w}function Ug(){let p=ae.curMode||"closeup";if(p==="room"){let Le=ae.curRoomId||Q||ve.rawById&&Array.from(ve.rawById.keys())[0]||"",He=Vd(Le);if(!He)return null;let yt=Zt.room,Pt=(yt.thetaDeg||10)*Ln+ae.yawOffset,xt=Math.max(45,Math.min(75,Number(yt.elevDeg)||55))*Ln,Ft=Math.min(He.span*.25,3.5)*(yt.distScale||1.15)*ae.distScale,Kt=He.span*.95*Math.tan(xt)*(yt.distScale||1.15)*ae.distScale;return $l({pos:new T(He.cx+Ft*Math.sin(Pt),He.floorY+Math.max(4.5,Kt),He.cz+Ft*Math.cos(Pt)),look:new T(He.cx,He.floorY+.7,He.cz),fov:yt.fov||40},Le,{roomMode:!0})}if(p==="pair"){let Le=ze?ze.fSlot:null,He=ze?ze.mSlot:null;if(!Le||!He){let xt=Zl(ae.curFocusName)||ui(),Ft=xt&&xt.actor&&xt.actor.roomId||ae.curRoomId,Kt=Fd(Ft),ct=Kt.filter(vt=>vt.actor&&(vt.pairRole||vt.pairAction)),ht=ct.length>=2?ct:Kt;ht.length>=2&&(Le=ht.find(vt=>(vt.actor.pairFm||"")!=="m")||ht[0],He=ht.find(vt=>vt!==Le)||ht[1])}let yt=Le&&Le.actor&&String(Le.actor.roomId||""),Pt=He&&He.actor&&String(He.actor.roomId||"");if(Le&&He&&Le!==He&&yt&&yt===Pt){let xt=Le.group.position,Ft=He.group.position,Kt=(xt.x+Ft.x)/2,ct=(xt.y+Ft.y)/2,ht=(xt.z+Ft.z)/2,vt=Zt.pair,ie=ze&&ze.headH||1.8,Ze=Math.max(.35,Math.min(vt.lookHeight,ie-.42)),zt=vt.height+(ie<1?.08:0),At=(Le.group.rotation.y||0)+vt.yawDeg*Ln+ae.yawOffset,Gt=vt.dist*ae.distScale;return $l({pos:new T(Kt+Math.sin(At)*Gt,ct+zt+ae.pitchOffset,ht+Math.cos(At)*Gt),look:new T(Kt,ct+Ze+ae.pitchOffset*.5,ht),fov:vt.fov},yt)}}let M=Zl(ae.curFocusName)||ui()||Fd(ae.curRoomId)[0];if(!M)return null;let _=M.group.position,w=Zt.closeup,A=ze&&(ze.fSlot===M||ze.mSlot===M)&&(ze.headH||1.8)<1.45,k=M.actor.soloState==="sit"||A||!!M.pairRole&&(M.headH||1.86)<1.35,V=A&&(ze.headH||1)<.98,D=V?1.3:k?w.sitHeight:w.height,te=V?.58:k?w.sitLookHeight:w.lookHeight,xe=(M.group.rotation.y||0)+w.yawDeg*Ln+ae.yawOffset,be=w.dist*ae.distScale,Oe=M.actor&&M.actor.roomId||ae.curRoomId;return $l({pos:new T(_.x+Math.sin(xe)*be,_.y+D+ae.pitchOffset,_.z+Math.cos(xe)*be),look:new T(_.x,_.y+te+ae.pitchOffset*.5,_.z),fov:w.fov},Oe)}function Wi(p=0,M=!1){if(!ae.on)return;let _=Ug();if(!_||!Qr(_.pos)||!Qr(_.look)){Wt();return}let w=.05;if((u.near!==w||Math.abs(u.fov-_.fov)>.05)&&(u.near=w,u.fov=_.fov,u.updateProjectionMatrix()),M||!ae.inited||p<=0||!Qr(ae.pos)||!Qr(ae.look))ae.pos.copy(_.pos),ae.look.copy(_.look),ae.inited=!0;else if(ae.pos.distanceTo(_.pos)>7.5)ae.pos.copy(_.pos),ae.look.copy(_.look);else{let A=1-Math.exp(-Zt.smooth*p);ae.pos.lerp(_.pos,A),ae.look.lerp(_.look,A)}u.position.copy(ae.pos),u.lookAt(ae.look)}function Og(p={}){let M=p||{};if(M.params){let _={...Zt,...M.params,closeup:{...Zt.closeup,...M.params.closeup||{}},pair:{...Zt.pair,...M.params.pair||{}},room:{...Zt.room,...M.params.room||{}}};Zt=Sr(_)}if(M.mode&&(ae.mode=String(M.mode)),M.focusName!==void 0&&(ae.focusName=String(M.focusName||""),M.focusName&&(ae.curFocusName=String(M.focusName))),M.on===!1)return ae.on=!1,ae.autoFp=!1,Ve.on&&Mn(!1),fi(),Wt(),Ks();if(M.on===!0||ae.on){if(ae.mode==="fp")return ae.on=!1,Mn(!0),fi(),Ks();Ve.on&&Mn(!1),ae.on=!0,ae.curMode=ae.mode&&ae.mode!=="auto"&&ae.mode!=="fp"?ae.mode:ae.curMode||"closeup",!ae.curFocusName&&ae.focusName&&(ae.curFocusName=ae.focusName),!M.keepOffset&&M.resetOffset&&(ae.yawOffset=0,ae.pitchOffset=0,ae.distScale=1),M.snap!==!1&&(ae.inited=!1),fi(),Wi(0,!0)}return Ks()}function Ks(){return{on:!!ae.on,mode:ae.mode,curMode:ae.curMode,curFocusName:ae.curFocusName,curRoomId:ae.curRoomId,firstPerson:!!Ve.on,fov:+(u.fov||32).toFixed(1),pos:u.position.toArray().map(p=>+p.toFixed(2))}}function Dg(p){if(!p)return"";let M=p.steps[p.idx]||{};return`\u25B6 \u573A\u666F\u64AD\u653E ${Math.max(0,p.idx+1)}/${p.steps.length}${M.label?" \xB7 "+M.label:""}`}function Kl(){let p=Ke||Ue;Ke=null,p&&Yl(p)}function Jl(){ae.on=!1,ae.autoFp=!1,Ve.on&&Mn(!1),fi(),Wt(),Vi(),Wt()}function Fg(p={}){let M=!!ln;if(ln=null,!ye)return M?(Kl(),Jl(),bt("\u821E\u53F0\u5C31\u7EEA \xB7 \u5DF2\u6062\u590D\u6C99\u76D8\u89C6\u56FE","normal"),!0):!1;let _=ye;if(ye=null,Je++,_.timer){try{clearTimeout(_.timer)}catch{}_.timer=0}if(p.silent!==!0){_.handlers&&_.handlers.keepStageCameraOnEnd===!0?(ae.inited=!1,Wi(0,!0),bt(`\u23F8 \u5DF2\u6682\u505C\u4E8E ${_.idx+1}/${_.steps.length}${_.steps[_.idx]&&_.steps[_.idx].label?" \xB7 "+_.steps[_.idx].label:""}`,"normal")):(Kl(),Jl(),bt("\u821E\u53F0\u5C31\u7EEA \xB7 \u5DF2\u6062\u590D\u6C99\u76D8\u89C6\u56FE","normal"));try{_.handlers&&_.handlers.onDone&&_.handlers.onDone()}catch{}}return!0}function Bg(p,M={},_={}){if(!Ue)return!1;if(ye){if(ye.timer)try{clearTimeout(ye.timer)}catch{}ye=null,Je++}ln=null;let w=Array.isArray(p)?p:p&&p.steps||[];if(!w.length)return!1;let A=Math.max(0,Math.min(w.length-1,Math.round(Number(_&&_.startIndex)||0))),k=++Je;ye={token:k,steps:w,idx:A-1,timer:0,handlers:M||{},baseView:Ue},(ae.on||ae.mode==="fp")&&(ae.on=!0,Ve.on&&ae.mode!=="fp"&&Mn(!1),fi()),bt(`\u25B6 \u573A\u666F\u64AD\u653E ${A+1}/${w.length}`,"ok");let V=()=>{if(Jr||!ye||ye.token!==k)return;let D=ye,te=D.idx+1;if(te>=D.steps.length){if(ye=null,Je++,D.timer){try{clearTimeout(D.timer)}catch{}D.timer=0}if(ln=null,D.handlers&&D.handlers.keepStageCameraOnEnd===!0){let be=D.steps[Math.max(0,D.steps.length-1)]||{};ae.on&&(ae.inited=!1,Wi(0,!0)),bt(`\u23F8 \u64AD\u653E\u7ED3\u675F\uFF08\u5171 ${D.steps.length} \u62CD\uFF09${be.label?" \xB7 "+be.label:""}`,"normal")}else Kl(),Jl(),bt("\u821E\u53F0\u5C31\u7EEA \xB7 \u672C\u8F6E\u64AD\u653E\u5B8C\u6BD5","ok");try{D.handlers&&D.handlers.onDone&&D.handlers.onDone()}catch{}return}D.idx=te;let se=D.steps[te]||{};ye.moveMs=Math.max(500,Number(se.moveMs)||(se.kind==="move"?1800:1500));try{Array.isArray(se.actors)&&se.actors.length&&Mi(se.actors,t.avatarMode==="simple"?"simple":"vrm",{snap:!!se.snap}),se.roomId&&Qa(se.roomId),(ae.on||ae.mode==="fp")&&Bd(se,te===A||se.kind==="move")}catch(be){console.warn("[map3d] \u64AD\u653E\u7B2C "+(te+1)+" \u62CD\u5F02\u5E38\uFF1A",be)}if(!ye||ye.token!==k)return;bt(Dg(D),"ok");try{D.handlers&&D.handlers.onStep&&D.handlers.onStep(se,te,D.steps.length)}catch{}let xe=Math.max(350,Number(se.duration)||3e3);D.timer=setTimeout(V,xe)};return V(),!0}function Vg(p,M={}){if(!p)return!1;if(ye){let _=ye;if(ye=null,Je++,_.timer){try{clearTimeout(_.timer)}catch{}_.timer=0}try{_.handlers&&typeof _.handlers.onInterrupt=="function"&&_.handlers.onInterrupt()}catch{}}return ln={idx:Math.max(0,Number(M.index)||0),total:Math.max(1,Number(M.total)||1),step:p},M.useStageCamera!==!1&&(ae.on=!0,fi()),Array.isArray(p.actors)&&p.actors.length&&Mi(p.actors,t.avatarMode==="simple"?"simple":"vrm",{snap:M.snap!==!1}),p.roomId&&Qa(p.roomId),ye&&(ye.moveMs=900),(ae.on||ae.mode==="fp")&&Bd(p,!0),ae.on&&Wi(0,!0),bt(`\u23F8 \u5B9A\u683C\u9884\u89C8 ${ln.idx+1}/${ln.total}${p.label?" \xB7 "+p.label:""}`,"ok"),!0}function zg(p){return!Array.isArray(p)||!p.length||!ye?!1:(ye.steps=p,ye.idx>=p.length&&(ye.idx=p.length-1),!0)}function zd(){if(ln){let M=ln.step||{};return{idx:ln.idx,total:ln.total,kind:M.kind||"",label:M.label||"",caption:M.caption||"",roomId:M.roomId||"",preview:!0}}if(!ye)return null;let p=ye.steps[ye.idx]||null;return{idx:ye.idx,total:ye.steps.length,kind:p?p.kind:"",label:p&&p.label||"",caption:p&&p.caption||"",roomId:p&&p.roomId||"",preview:!1}}function Hg(){if(Jr=!0,ye){if(ye.timer)try{clearTimeout(ye.timer)}catch{}ye=null}Ke=null;try{cancelAnimationFrame(Nd)}catch{}try{Pr&&clearTimeout(Pr)}catch{}Pr=0,$s=null;try{window.removeEventListener("pointerup",I)}catch{}try{window.removeEventListener("pointercancel",I)}catch{}try{window.removeEventListener("blur",$)}catch{}for(let p of Array.from(J.values()))$t(p);J.clear();for(let{el:p}of le)p&&p.parentNode&&p.parentNode.removeChild(p);for(le.length=0,pi(we);F.children.length;)F.remove(F.children[0]);try{c.dispose()}catch{}try{c.domElement.parentNode&&c.domElement.parentNode.removeChild(c.domElement)}catch{}}function Gg(){if(ae.on){ae.yawOffset=0,ae.pitchOffset=0,ae.distScale=1,Wi(0,!0);return}if(Ve.on){Ve.inited=!1,Ve.fov=58,Ve.pitch=-.04,Wt();return}_t.theta=Ii,_t.elev=Pn,Vi()}function Wg(){Ve.on&&Mn(!1),ae.on&&(ae.on=!1,ae.autoFp=!1,fi()),_t.theta=Ii,_t.elev=Pn,Vi()}function Mn(p,M={}){let _=p!==!1;if(Ve.on===_)return Ve.on;if(Ve.on=_,Ve.inited=!1,Yt=null,Ve.on){ae.on&&!(M&&M.fromStage)&&(ae.on=!1,fi()),ae.on&&fi();let w=ui();w?bt(`\u7B2C\u4E00\u4EBA\u79F0 \xB7 ${w.name} \xB7 \u62D6\u52A8\u8F6C\u89C6\u89D2 / \u6EDA\u8F6E\u8C03\u89C6\u91CE`):bt("\u7B2C\u4E00\u4EBA\u79F0\uFF1A\u7B49\u5F85\u4F60\u7684\u89D2\u8272\u4E0A\u53F0","err")}else Rg(),Cr();return Wt(),Ve.on}return Ud(),{setDom:Ig,setView:Ng,setCurrentRoom:Qa,resetCamera:Gg,fitPanorama:Wg,toggleFirstPerson:()=>Mn(!Ve.on),setFirstPerson:Mn,isFirstPerson:()=>Ve.on,setStageCamera:Og,getStageCamera:Ks,previewStep:Vg,updatePlaybackSteps:zg,playScene:Bg,stopPlayback:Fg,isPlaying:()=>!!ye,getPlaybackInfo:zd,reloadVrm:Cg,dispose:Hg,getStatus:()=>({text:lt,tone:Za}),getDebug:()=>({viewW:Bt,viewH:hi,cw:a&&a.clientWidth,ch:a&&a.clientHeight,bufW:gi.width,bufH:gi.height,connected:gi.isConnected,playing:!!ye,playback:zd(),stageCam:Ks(),firstPerson:Ve.on,fpYaw:+Ve.yaw.toFixed(2),fpPitch:+Ve.pitch.toFixed(2),fpFov:Ve.fov,pair:ze?{action:ze.action,label:ze.label,fName:ze.fName,mName:ze.mName,headH:ze.headH}:null,self:ui()?{name:ui().name,eye:[ui().group.position.x,ui().group.position.y+1.48,ui().group.position.z].map(p=>+p.toFixed(2))}:null,engines:Array.from(J.values()).filter(p=>p.engine&&p.loaded).map(p=>{let M=p.engine.getDebug();return{name:p.name,state:M.state,overlays:M.overlays.map(_=>`${_.id}:${_.weight}`),speaking:M.speaking}})}),getCanvas:()=>c.domElement}}export{vw as createMap3dController};
/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
/*! (c) 2019-2026 pixiv Inc. - https://github.com/pixiv/three-vrm/blob/release/LICENSE */
/*!
 * @pixiv/three-vrm-core v3.5.5
 * The implementation of core features of VRM, for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-core is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
/*!
 * @pixiv/three-vrm-materials-mtoon v3.5.5
 * MToon (toon material) module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-materials-mtoon is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
/*!
 * @pixiv/three-vrm-materials-hdr-emissive-multiplier v3.5.5
 * Support VRMC_hdr_emissiveMultiplier for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-materials-hdr-emissive-multiplier is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
/*!
 * @pixiv/three-vrm-materials-v0compat v3.5.5
 * VRM0.0 materials compatibility layer plugin for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-materials-v0compat is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
/*!
 * @pixiv/three-vrm-node-constraint v3.5.5
 * Node constraint module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-node-constraint is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
/*!
 * @pixiv/three-vrm-springbone v3.5.5
 * Spring bone module for @pixiv/three-vrm
 *
 * Copyright (c) 2019-2026 pixiv Inc.
 * @pixiv/three-vrm-springbone is distributed under MIT License
 * https://github.com/pixiv/three-vrm/blob/release/LICENSE
 */
