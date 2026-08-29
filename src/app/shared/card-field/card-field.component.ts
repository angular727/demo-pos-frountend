import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-card-field',
  templateUrl: './card-field.component.html',
  styleUrls: ['./card-field.component.scss']
})
export class CardFieldComponent implements OnInit {

  constructor() { }

  @Input() label: string = '';
  @Input() text: string = '';
  @Input() maxLength: number = 50;

  showFullText: boolean = false;
  isLongText: boolean = false;
  truncatedText: string = '';

  ngOnInit() {
    if(typeof this.text !== 'string') {
      return
    }
    this.isLongText = this.text.length > this.maxLength;
    this.truncatedText = this.isLongText ? 
      `${this.text.substring(0, this.maxLength)}...` : 
      this.text;
  }

  toggleText() {
    this.showFullText = !this.showFullText;
  }

}
