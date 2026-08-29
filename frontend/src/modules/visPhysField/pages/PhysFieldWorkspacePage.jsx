/** 三维物理场工作区页面；只负责组合一级视口和二级业务面板。 */

import { PhysFieldProvider } from '../components/PhysFieldProvider.jsx';
import PhysFieldViewport from '../components/PhysFieldViewport.jsx';

/** 渲染物理场工作区基座；目录重构阶段不新增公开路由。 */
export default function PhysFieldWorkspacePage() {
  return <PhysFieldProvider><PhysFieldViewport /></PhysFieldProvider>;
}
