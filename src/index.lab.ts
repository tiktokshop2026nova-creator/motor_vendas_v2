import {registerRoot} from 'remotion';
import {RemotionRootLab} from './RootLab';

// Entry exclusiva do lab legado (26 composicoes sem ChassiRaioX).
// Para renderizar: npx remotion studio/remotion render --entry-point=src/index.lab.ts
registerRoot(RemotionRootLab);
