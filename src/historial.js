module.exports = function historial(app, supabase) {
  // HISTORIAL GENERAL
  app.get("/historial", async (req, res) => {
    const { data, error } = await supabase
      .from("datos")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) return res.status(500).send(error);
    res.json(data);
  });

  // HISTORIAL POR FECHA
  app.get("/historial/:fecha", async (req, res) => {

    const fecha = req.params.fecha;

    const { data, error } = await supabase
      .from("datos")
      .select("*")
      .gte("created_at", fecha + "T00:00:00")
      .lte("created_at", fecha + "T23:59:59")
      .order("created_at", { ascending: true });

    if (error) return res.status(500).send(error);
    res.json(data);
  });

  // LISTA DE FECHAS
  app.get("/fechas", async (req, res) => {

    const { data, error } = await supabase
      .from("datos")
      .select("created_at");

    if (error) return res.status(500).send(error);

    const fechas = [...new Set(
      data.map(d => d.created_at.split("T")[0])
    )];

    res.json(fechas);
  });
};
