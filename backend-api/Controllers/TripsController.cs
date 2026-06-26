using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;

namespace backend_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TripsController : ControllerBase
{
    private readonly HttpClient _supabaseClient;

    // We use Dependency Injection to grab the Supabase client we set up in Program.cs
    public TripsController(IHttpClientFactory clientFactory)
    {
        _supabaseClient = clientFactory.CreateClient("Supabase");
    }

    // GET: api/trips
    [HttpGet]
    public async Task<IActionResult> GetAllTrips()
    {
        var response = await _supabaseClient.GetAsync("/rest/v1/trips?select=*");
        
        if (response.IsSuccessStatusCode)
        {
            var content = await response.Content.ReadAsStringAsync();
            return Content(content, "application/json"); 
        }
        
        return StatusCode((int)response.StatusCode, "Failed to fetch trips from Supabase");
    }

    // POST: api/trips
    [HttpPost]
    public async Task<IActionResult> CreateTrip([FromBody] JsonElement tripData)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "/rest/v1/trips");
        
        var jsonString = tripData.GetRawText();
        request.Content = new StringContent(jsonString, Encoding.UTF8, "application/json");
        
        request.Headers.Add("Prefer", "return=representation");

        var response = await _supabaseClient.SendAsync(request);

        if (response.IsSuccessStatusCode)
        {
            var content = await response.Content.ReadAsStringAsync();
            return Content(content, "application/json");
        }

        var errorContent = await response.Content.ReadAsStringAsync();
        return StatusCode((int)response.StatusCode, $"Supabase Error: {errorContent}");
    }
    
    // GET: api/trips/{tripId}/scholars
    [HttpGet("{tripId}/scholars")]
    public async Task<IActionResult> GetScholarsForTrip(Guid tripId)
    {
        var query = $"/rest/v1/trip_learners?select=status,learners(id,first_name,last_name)&trip_id=eq.{tripId}";
        
        var response = await _supabaseClient.GetAsync(query);
        
        if (response.IsSuccessStatusCode)
        {
            var content = await response.Content.ReadAsStringAsync();
            return Content(content, "application/json"); 
        }
        
        var errorContent = await response.Content.ReadAsStringAsync();
        return StatusCode((int)response.StatusCode, $"Supabase Error: {errorContent}");
    }

    // PATCH: api/trips/{tripId}/scholars/{learnerId}/status
    [HttpPatch("{tripId}/scholars/{learnerId}/status")]
    public async Task<IActionResult> UpdateScholarStatus(Guid tripId, Guid learnerId, [FromBody] UpdateStatusRequest request)
    {
        var updateData = new { status = request.Status };
        var json = System.Text.Json.JsonSerializer.Serialize(updateData);
        var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");

        var query = $"/rest/v1/trip_learners?trip_id=eq.{tripId}&learner_id=eq.{learnerId}";
        
        var response = await _supabaseClient.PatchAsync(query, content);
        
        if (!response.IsSuccessStatusCode)
        {
            var errorContent = await response.Content.ReadAsStringAsync();
            return StatusCode((int)response.StatusCode, $"Supabase Error updating scholar: {errorContent}");
        }

        string? eventType = request.Status switch
        {
            "Boarded" => "boarded",
            "Dropped Off" => "dropped_off",
            _ => null
        };

        if (eventType != null)
        {
            var logData = new
            {
                trip_id = tripId,
                learner_id = learnerId,
                event_type = eventType,
                latitude = request.Latitude ?? 0m,
                longitude = request.Longitude ?? 0m
            };

            var logJson = System.Text.Json.JsonSerializer.Serialize(logData);
            var logContent = new StringContent(logJson, System.Text.Encoding.UTF8, "application/json");
            
            var logResponse = await _supabaseClient.PostAsync("/rest/v1/event_logs", logContent);
            
            if (!logResponse.IsSuccessStatusCode)
            {
                var logError = await logResponse.Content.ReadAsStringAsync();
                Console.WriteLine($"⚠️ Warning: Scholar status updated, but event log failed: {logError}");
            }
        }

        return Ok(new { message = "Status updated and event logged successfully!" });
    }

    // PATCH: api/trips/{tripId}/status
    [HttpPatch("{tripId}/status")]
    public async Task<IActionResult> UpdateTripStatus(Guid tripId, [FromBody] UpdateStatusRequest request)
    {
        var updateData = new { status = request.Status };
        var json = System.Text.Json.JsonSerializer.Serialize(updateData);
        var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");

        var query = $"/rest/v1/trips?id=eq.{tripId}";
        
        var response = await _supabaseClient.PatchAsync(query, content);
        
        if (response.IsSuccessStatusCode)
        {
            return Ok(new { message = "Trip status updated successfully!" });
        }
        
        var errorContent = await response.Content.ReadAsStringAsync();
        return StatusCode((int)response.StatusCode, $"Supabase Error: {errorContent}");
    }

    public class UpdateStatusRequest 
    {
        public string? Status { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
    }

    // POST: api/trips/{tripId}/location
    [HttpPost("{tripId}/location")]
    public async Task<IActionResult> UpdateLiveLocation(Guid tripId, [FromBody] LiveLocationRequest request)
    {
        // FIXED: Only sending the two columns we know exist in Supabase!
        var locationData = new 
        { 
            current_latitude = request.Latitude, 
            current_longitude = request.Longitude
        };

        var json = JsonSerializer.Serialize(locationData);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var query = $"/rest/v1/trips?id=eq.{tripId}";
        
        var response = await _supabaseClient.PatchAsync(query, content);
        
        if (response.IsSuccessStatusCode)
        {
            return Ok();
        }
        
        var errorContent = await response.Content.ReadAsStringAsync();
        
        // ADDED: Print the exact Supabase error to your C# backend terminal
        Console.WriteLine($"⚠️ Supabase Location Update Error: {errorContent}");
        
        return StatusCode((int)response.StatusCode, $"Failed to update live location: {errorContent}");
    }

    public class LiveLocationRequest 
    {
        public decimal Latitude { get; set; }
        public decimal Longitude { get; set; }
    }
}