import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-cross-sign',
  templateUrl: './cross-sign.component.html',
  styleUrls: ['./cross-sign.component.scss']
})
export class CrossSignComponent implements OnInit {
  @Input() topLeft: number;
  @Input() topRight: number;
  @Input() bottomLeft: number;
  @Input() bottomRight: number;
  constructor() { }

  ngOnInit(): void {
  }

}
