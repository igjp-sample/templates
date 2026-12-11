import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
  defineComponents,
  IgcDockManagerComponent,
  IgcDockManagerLayout,
  IgcDockManagerPaneType,
  IgcSplitPaneOrientation,
} from '@infragistics/igniteui-dockmanager';

defineComponents(IgcDockManagerComponent);

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Home {
  public layout: IgcDockManagerLayout = {
    rootPane: {
      type: IgcDockManagerPaneType.splitPane,
      orientation: IgcSplitPaneOrientation.vertical,
      panes: [
        {
          header: "Content 1",
          type: IgcDockManagerPaneType.contentPane,
          contentId: "content1",
        },
        {
          type: IgcDockManagerPaneType.splitPane,
          orientation: IgcSplitPaneOrientation.horizontal,
          panes: [
            {
              header: "Content 2",
              type: IgcDockManagerPaneType.contentPane,
              contentId: "content2",
            },
            {
              header: "Content 3",
              type: IgcDockManagerPaneType.contentPane,
              contentId: "content3",
            },
          ],
        },
      ],
    },
    floatingPanes: []
  };
}
