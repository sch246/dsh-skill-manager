# dsh-skill-manager

Installation and maintenance start at [STATE](.intent/state/STATE.md), including target drift, ownership, removal and evidence limits.

An external Host/Web plugin consuming the selected DeepSeek Harness checkout's skill-management extension interfaces. The current source integration target is `0.1.6-alpha.2` with `setInvocationOverrides()`, `listAll()`, `skills/initial-catalog`, ignorable Session events, the `session-maybe` scoped `conversation.hero.controls` slot, and external Typert project references. Stock version numbers alone do not establish that those interfaces are present; inspect the selected checkout and its built declarations.

The Host half owns the settings-backed disabled-skill policy, `/skills`, and the `skillManager` Remote. The browser half mounts this package's generated Remote contribution through Harness's generic `ctx.remote.$mount(...)` seam, then adds the Skills settings section and the blank-session “inject catalog at start” control. No package-specific Remote import remains in Harness.

Harness owns provider discovery, invocation enforcement, catalog publication, Session storage, and the generic UI and Remote interfaces. This plugin is the sole disabled-skill policy owner and owns the catalog-choice event and projection. Build the package explicitly, then use setup to install its Bundle through the selected CLI; removal removes that Bundle. Neither profile operation builds or patches source. Historical patch receipts are reported and preserved; they do not block a profile transaction or authorize reversing Host source.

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

根 scripts 暴露 `build`、`typecheck`、`setup`、`inspect`、`remove`。固定开发工具为 TypeScript 5.9.3、tsdown 0.22.14、pnpm 10.17.1；构建直接调用已安装 Node 工具，不自动安装依赖。可使用根目录自身的 `node_modules`，或以 `DSH_BUILD_TOOLS` 指向已有工具目录；构建依赖仅创建候选内的独立目录和叶子链接。安装／移除调用明确 checkout 的已构建 CLI，变更 profile 的依赖、锁文件和 Bundle，并检查安装记录一致性；不会重启服务。Node 入口不依赖 Bash；本次没有 Windows 执行证据。

目标 Host 必须先通过自己的构建流程生成当前源码对应的声明和 Remote 产物。插件的 `build` 与 `typecheck` 都先生成本包 Host 声明和 Remote，再检查 Client；`typecheck` 因而也写入本包 `lib/`。Host 依赖链接位于包内 `node_modules`，防止已安装的 peer 遮蔽选定 checkout；根 `node_modules` 仅用于构建工具。`harness` 链接供编译配置继承、项目引用和 Typert 生成器读取选定源码，安装不使用它改写 Host。安装只注册实际包路径。升级时按 STATE 检查接口；卸载保留设置数据、会话日志和共享 Host 能力。目录选择事件携带 `ignorable: true`，卸载后日志仍可读取。构建、浏览器冷加载、交互和卸载验证各自提供不同证据；源码适配不代表已部署验收。

The semantic package is under `.intent/`. Its current state selects no active or candidate realization lock; the retained candidate 1 lock is historical extraction evidence only.

After building, run `DSH_CHECKOUT=/absolute/harness npm test` for exported-artifact, generated-Remote, Hero binding and installer-record checks. The component checks use the selected Host's installed `jsdom` and `@testing-library/react` with its React instance. They verify the supplied `session-maybe` identities, not a live browser's slot composition. `pnpm install --frozen-lockfile --ignore-scripts` checks the independent dependency lock; builds then link the selected integration interfaces.
