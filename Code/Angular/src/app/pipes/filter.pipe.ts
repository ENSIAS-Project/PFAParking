import { Pipe, PipeTransform } from "@angular/core";
import { Place } from "../models/parking.model";

@Pipe({
  name: "filter",
  standalone: true,
})
export class FilterPipe implements PipeTransform {
  transform(items: Place[] | null, filterStatus: string): Place[] {
    if (!items) {
      return [];
    }

    if (!filterStatus) {
      return items;
    }

    return items.filter((item) => item.status === filterStatus);
  }
}
