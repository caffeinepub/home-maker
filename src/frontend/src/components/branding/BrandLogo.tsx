export default function BrandLogo() {
  return (
    <div className="flex items-center gap-2">
      <img
        src="/assets/generated/home-maker-logo.dim_512x512.png"
        alt="Home Maker"
        className="h-10 w-10 object-contain"
      />
      <span className="text-xl font-bold text-foreground">Home Maker</span>
    </div>
  );
}
