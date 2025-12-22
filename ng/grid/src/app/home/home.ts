import { Component } from '@angular/core';
import { IgxColumnComponent } from '@infragistics/igniteui-angular/grids/core';
import { IgxGridComponent } from '@infragistics/igniteui-angular/grids/grid';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [IgxGridComponent, IgxColumnComponent],
})
export class Home {
  sampleData = [
    { id: 1, name: 'John', country: 'USA', age: 37 },
    { id: 2, name: 'Alice', country: 'India', age: 32 },
    { id: 3, name: 'Bob', country: 'Korea', age: 25 },
    { id: 4, name: 'Doe', country: 'Japan', age: 20 },
  ];
}
