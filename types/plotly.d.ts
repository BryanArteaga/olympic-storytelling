declare module "react-plotly.js" {
  import { Component } from "react";
  import { PlotData, Layout, Config } from "plotly.js";
  import { PlotParams } from "react-plotly.js";

  declare module "react-plotly.js" {
    interface PlotParams {
      onClick?: (event: any) => void;
    }
  }

  interface PlotParams {
    data: Partial<PlotData>[];
    layout?: Partial<Layout>;
    config?: Partial<Config>;
    style?: React.CSSProperties;
    className?: string;
    onInitialized?: (figure: any, graphDiv: HTMLElement) => void;
    onUpdate?: (figure: any, graphDiv: HTMLElement) => void;
    onPurge?: (figure: any, graphDiv: HTMLElement) => void;
    onError?: (err: any) => void;
    debug?: boolean;
    useResizeHandler?: boolean;
    divId?: string;
  }

  export default class Plot extends Component<PlotParams> {}
}
