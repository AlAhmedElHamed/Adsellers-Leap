import { api, APIError } from "encore.dev/api";
import { campaignsDB } from "./db";

export interface DeleteCampaignRequest {
  id: number;
}

// Deletes a campaign.
export const deleteCampaign = api<DeleteCampaignRequest, void>(
  { expose: true, method: "DELETE", path: "/campaigns/:id" },
  async (req) => {
    const result = await campaignsDB.queryRow<{ count: number }>`
      DELETE FROM campaigns WHERE id = ${req.id}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("campaign not found");
    }
  }
);
