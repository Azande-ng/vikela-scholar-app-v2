using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Load Supabase configuration
var supabaseUrl = builder.Configuration["Supabase:Url"]!;
var supabaseKey = builder.Configuration["Supabase:AnonKey"]!;

// 2. Pre-configure a named HttpClient with Supabase security headers
builder.Services.AddHttpClient("Supabase", client => {
    client.BaseAddress = new Uri(supabaseUrl);
    client.DefaultRequestHeaders.Add("apikey", supabaseKey);
    client.DefaultRequestHeaders.Add("Authorization", $"Bearer {supabaseKey}");
});

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// 3. Configure a single, clean CORS policy
builder.Services.AddCors(options => 
{
    options.AddPolicy("AllowAll", policy => 
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

var app = builder.Build();

// 4. Order matters! Apply the CORS policy right at the start of the app pipeline
app.UseCors("AllowAll");

app.MapOpenApi();
app.MapScalarApiReference(); // Accessible at /scalar/v1

// 🛑 REMOVED app.UseHttpsRedirection() to stop the broken local HTTP->HTTPS redirect loop

app.UseAuthorization();
app.MapControllers();

app.Run();