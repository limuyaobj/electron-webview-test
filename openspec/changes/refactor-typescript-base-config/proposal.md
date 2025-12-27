# Proposal: 重构 TypeScript 配置引入基础配置文件

## Change ID
`refactor-typescript-base-config`

## Summary
通过创建 `tsconfig.base.json` 来提取 `tsconfig.main.json`、`tsconfig.preload.json` 和 `tsconfig.renderer.json` 中的公共配置项,消除重复配置,提高可维护性。

## Motivation
当前三个 TypeScript 配置文件存在大量重复:
- 相同的 `compilerOptions` (target, module, moduleResolution, strict 等)
- 相同的路径别名配置
- 相同的类型检查选项

这导致:
1. **维护困难**: 修改公共配置需要在三个文件中同步更新
2. **容易出错**: 可能遗漏某个文件的更新导致配置不一致
3. **违反 DRY 原则**: 配置重复增加维护成本

通过引入基础配置文件,可以:
- 集中管理公共配置
- 子配置只需声明差异化选项
- 提高配置一致性和可维护性

## Proposed Solution
1. 创建 `tsconfig.base.json` 包含所有公共配置
2. 三个子配置通过 `extends` 继承基础配置
3. 保留各模块的特定配置(如 types, jsx, lib 等)

## Scope
### In Scope
- 创建 `tsconfig.base.json`
- 更新 `tsconfig.main.json`、`tsconfig.preload.json`、`tsconfig.renderer.json` 使用继承
- 更新 typescript-config 规格文档

### Out of Scope
- 修改现有 TypeScript 编译逻辑
- 修改构建工具配置
- 路径别名调整

## Affected Specifications
- `typescript-config` - 需要添加基础配置文件的要求

## Risks & Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| TypeScript 配置继承兼容性问题 | 低 | TypeScript 原生支持 extends,风险很低 |
| IDE 类型提示失效 | 低 | 验证 VSCode 类型提示仍正常工作 |
| 构建工具配置不兼容 | 低 | 不改变输出文件,仅重构配置结构 |

## Success Criteria
1. ✅ `tsconfig.base.json` 包含所有公共配置
2. ✅ 三个子配置成功继承基础配置
3. ✅ `npx tsc --build` 类型检查正常工作
4. ✅ IDE 类型提示和跳转功能正常
5. ✅ 配置文件更简洁,重复代码减少 60% 以上

## Related Changes
无 - 这是独立的重构任务
