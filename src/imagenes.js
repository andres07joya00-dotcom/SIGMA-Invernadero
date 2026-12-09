const express = require("express");

module.exports = function imagenes(app, supabase) {
  app.post("/upload", express.raw({ type: "image/jpeg", limit: "5mb" }), async (req, res) => {
    try {
      const fileBuffer = req.body;

      const now = new Date();
      const fileName = `foto_${Date.now()}.jpg`;

      const { error } = await supabase.storage
        .from("imagenes")
        .upload(fileName, fileBuffer, {
          contentType: "image/jpeg"
        });

      if (error) {
        console.error("❌ Error subiendo imagen:", error);
        return res.status(500).send("Error subiendo imagen");
      }

      const url = supabase.storage.from("imagenes").getPublicUrl(fileName).data.publicUrl;

      const { error: dbError } = await supabase
        .from("imagenes")
        .insert([{
          nombre: fileName,
          url: url,
        }]);

      if (dbError) {
        console.error("❌ Error guardando en BD:", dbError);
      }

      console.log("📸 Imagen guardada:", fileName);
      res.send("OK");

    } catch (err) {
      console.error("❌ Error servidor:", err);
      res.status(500).send("Error");
    }
  });

  app.get("/imagenes", async (req, res) => {
    const { data, error } = await supabase
      .from("imagenes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return res.status(500).send(error);

    res.json(data);
  });

  app.get("/imagenes/:fecha", async (req, res) => {
    const fecha = req.params.fecha;

    const { data, error } = await supabase
      .from("imagenes")
      .select("*")
      .gte("created_at", fecha + "T00:00:00")
      .lte("created_at", fecha + "T23:59:59")
      .order("created_at", { ascending: true });

    if (error) return res.status(500).send(error);

    res.json(data);
  });
};
