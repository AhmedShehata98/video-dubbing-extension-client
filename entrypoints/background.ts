import { startJobRunner } from '@/modules/dubbing';

export default defineBackground(() => {
  startJobRunner();
});
