// Add custom element type for JSX
declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      "igc-dockmanager": React.DetailedHTMLProps<React.HTMLAttributes<IgcDockManagerComponent>, IgcDockManagerComponent> & {
        ref?: React.Ref<IgcDockManagerComponent>;
      };
    }
  }
}

defineComponents(IgcDockManagerComponent);
