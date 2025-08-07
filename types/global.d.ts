declare module 'react-plotly.js' {
  import { Component } from 'react';
  
  interface PlotParams {
    data: any[];
    layout?: any;
    config?: any;
    style?: React.CSSProperties;
    className?: string;
  }

  export default class Plot extends Component<PlotParams> {}
}

declare module 'plotly.js' {
  export interface PlotData {
    x?: any[];
    y?: any[];
    z?: any[];
    type?: string;
    mode?: string;
    name?: string;
    marker?: any;
    line?: any;
    text?: any;
    hovertemplate?: string;
    orientation?: string;
    yaxis?: string;
  }

  export interface Layout {
    title?: any;
    xaxis?: any;
    yaxis?: any;
    yaxis2?: any;
    plot_bgcolor?: string;
    paper_bgcolor?: string;
    font?: any;
    legend?: any;
    barmode?: string;
    hovermode?: string;
    margin?: any;
  }

  export interface Config {
    responsive?: boolean;
    displayModeBar?: boolean;
  }
}
