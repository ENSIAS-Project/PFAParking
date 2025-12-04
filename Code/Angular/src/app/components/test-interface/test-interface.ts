import { Component } from '@angular/core';
import { HeaderComponent } from "../../common/header/header";
import { FooterComponent } from "../../common/footer/footer";

@Component({
  selector: 'app-test-interface',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './test-interface.html',
  styleUrl: './test-interface.css',
})
export class TestInterface {

}
