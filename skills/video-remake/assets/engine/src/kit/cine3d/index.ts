// cine3d: real 3D for the real iPhone 18 Pro, the hero transistor and the code-built MacBook Air M1 ONLY (Ved,
// 26 Nov 2026). Everything else in the explainer kit stays 2D code. See references/kit.md "cine3d (real 3D)".
export * from './core';
export * from './phone';
export * from './innards';
export * from './transistor';
export * from './macbook';
export * from './macinnards';
export {Phone as Phone2D, PW as PHONE2D_W, PH as PHONE2D_H, mixPose, phonePoint, notchOf, NOTCH as PHONE2D_NOTCH, GLASS_Z, type Pose as Pose2D, type Screen as PhoneScreen, type PhoneView as Phone2DView} from './phone2d';
export {IOSScreen} from './ios';
export * from './internals';
export * from './wafer';
export * from './stack';
