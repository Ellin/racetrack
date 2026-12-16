export class Driver {
  constructor(
    carId,
    name = "",
    fastestTime = null,
    currentLap = 0,
    prevCrossingTime = null,
  ) {
    this.carId = carId;
    this.name = name;
    this.fastestTime = fastestTime;
    this.currentLap = currentLap;
    this.prevCrossingTime = prevCrossingTime;
  }

  add(name) {
    if (this.name !== "") {
      return false;
    }
    this.name = name;
    return true;
  }
  edit(name, carId) {
    if (name.trim() === "") {
      return false;
    }
    this.name = name.trim();
    this.carId = carId;
    return true;
  }
  deleteDriver() {
    this.name = "";
    this.fastestTime = null;
    this.currentLap = 0;
    this.prevCrossingTime = null;
  }
}
