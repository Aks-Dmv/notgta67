// Feet track the grid. Only the upper body uses a capped rhythm.
export class Gait {
  constructor(private readonly maxStride=1.5){}
  private phase=0;
  private feet=0;
  private previous=0;
  advance(seconds:number,speed:number,position:number){
    const distance=Math.abs(position-this.previous);
    this.previous=position;
    if(!speed){
      this.feet=0;
      this.phase=0;
      return {step:0,bob:0};
    }
    this.phase=(this.phase+seconds*Math.min(speed,3.6))%2;
    const lift=Math.sin(Math.PI*this.phase)**2;
    const amplitude=3*Math.min(1,speed/2.5,3.6/speed);
    // Accumulate travelled distance so a speed change never rewinds a leg.
    const running=Math.max(0,Math.min(1,(speed-4)/7));
    const length=1+(this.maxStride-1)*running;
    this.feet=(this.feet+distance/length)%2;
    const stride=this.feet%1;
    return {
      step:speed>.6 && stride>.15 && stride<.85?(this.feet<1?1:-1):0,
      bob:lift*amplitude
    };
  }
}
