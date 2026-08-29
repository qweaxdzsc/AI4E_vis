/** 三维物理场一级API；全部二级业务共享此防腐层。 */

import { requestJson } from '../../infrastructure/http/client.js';

/** 获取物理场数据集的现有可运行案例配置。 */
export const apiPhysFieldExample = (artifactId) => requestJson(`/api/examples/${encodeURIComponent(artifactId)}`);
