// Körs hos Cloudflare. Filerna i public/ visas som vanligt, allt annat finns inte.
export default {
  fetch() {
    return new Response("Finns inte", { status: 404 });
  }
};
