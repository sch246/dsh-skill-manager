# dsh-skill-manager

Installation and maintenance start at [STATE](.intent/state/STATE.md), including target drift, ownership, removal and evidence limits.

An external Host/Web plugin targeting DeepSeek Harness `c291e7961a515f6d7af9304e7fd1d257929aef26`. The repository carries its complete reversible Host adaptation; installation does not depend on unpublished Harness commits.

The Host half owns the settings-backed disabled-skill policy, `/skills`, and the `skillManager` Remote. The browser half mounts this package's generated Remote contribution through Harness's generic `ctx.remote.$mount(...)` seam, then adds the Skills settings section and the blank-session “inject catalog at start” control. No package-specific Remote import remains in Harness.

Harness supplies dynamic `dsh.client` loading and the generic Client Remote mount. The owned patch adds generic invocation overrides, all-layer enumeration, an initial-catalog waterfall, optional ignorable log-only events, the additive `conversation.hero.controls` slot, and opt-in analysis of explicitly referenced external projects. The plugin owns the catalog-choice event and its Session projection. Setup and removal use the patch digest, exact reverse check, and Git-private receipt; externally owned or drifted contributions are never reversed.

## 开发与安装入口

仓库根目录是 private 开发 workspace；实际 npm 包为 [`packages/dsh-skill-manager`](packages/dsh-skill-manager/package.json)。包路径与 npm 身份保持不变；根目录提供统一开发入口。

```sh
node scripts/plugin.mjs inspect
node scripts/plugin.mjs setup         # 只检查
node scripts/plugin.mjs remove        # 只检查
DSH_CHECKOUT=/absolute/harness DSH_BUILD_TOOLS=/absolute/node_modules node scripts/build.mjs build
DSH_CHECKOUT=/absolute/harness DSH_BUILD_TOOLS=/absolute/node_modules node scripts/build.mjs typecheck
DSH_CHECKOUT=/absolute/harness DSH_HOME=/absolute/dsh-home DSH_PROFILE=web node scripts/plugin.mjs setup --install
DSH_CHECKOUT=/absolute/harness DSH_HOME=/absolute/dsh-home DSH_PROFILE=web node scripts/plugin.mjs remove --remove
```

根 scripts 暴露 `build`、`typecheck`、`setup`、`inspect`、`remove`。固定开发工具为 TypeScript 5.9.3、tsdown 0.22.14、pnpm 10.17.1；构建直接调用已安装 Node 工具，不自动安装依赖。可使用根目录自身的 `node_modules`，或以 `DSH_BUILD_TOOLS` 指向已有工具目录；构建依赖仅创建候选内的独立目录和叶子链接。安装／移除调用明确 checkout 的已构建 CLI，变更 profile 的依赖、锁文件和 Bundle；不会重启服务。Windows 可使用同一 Node 入口，Host 补丁步骤需要 Git Bash。

安装执行补丁正反检查、归属凭据、目标 Host 声明和所需 Remote 生成、ui-conversation 声明与 bundle 重建、插件构建，再注册实际包路径。`scripts/build-host.mjs` 使用目标 Host 自己安装的 TypeScript 与 tsdown；插件构建使用下述固定工具。升级时按 STATE 检查上游等价能力；移除只撤销仍归本插件所有且精确匹配的 Host 内容，保留业务数据和其他改动。目录选择事件携带 `ignorable: true`，卸载后日志仍可读取。

The semantic package is under `.intent/`. Its current state selects no active or candidate realization lock; the retained candidate 1 lock is historical extraction evidence only.
