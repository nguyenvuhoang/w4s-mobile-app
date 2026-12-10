import { WORKFLOWCODE } from "@/constants/WorkflowCode";
import { apiService, BaseResponseModel } from "@/core/api";

export const systemRepository = {
  /**
   * Update user's default currency
   */
  async updateAppSettings(
    userCode: string,
    value: string,
  ): Promise<BaseResponseModel> {
    return await apiService.executeWorkflow(
      WORKFLOWCODE.WF_MB_UPDATE_CURRENCY_CODE,
      {
        user_code: userCode,
        currency_code: value,
      },
      false,
      true
    );
  },
};

