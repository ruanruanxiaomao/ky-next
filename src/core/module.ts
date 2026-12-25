/* 模块统一契约：每个迁移过来的模块只暴露 mount(root, ctx)，
   由壳层负责路由、顶栏与销毁；模块内部不碰 main/router/store。 */
export type ModuleContext = {
  navigate: (path: string) => void
  home: () => void
}

export type ModuleMount = (root: HTMLElement, ctx: ModuleContext) => () => void
