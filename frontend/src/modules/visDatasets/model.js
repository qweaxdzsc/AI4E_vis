/** 数据集查看模块的前端领域模型和状态字典。 */

export const DATA_QUALITY_STATUS = Object.freeze({ pass: '通过', warning: '需关注', error: '异常' });

/** 把后端Artifact DTO转换为页面使用的数据集对象。 */
export function toDataset(dto) {
  return { ...dto, artifactId: dto.artifact_id ?? dto.artifactId };
}
