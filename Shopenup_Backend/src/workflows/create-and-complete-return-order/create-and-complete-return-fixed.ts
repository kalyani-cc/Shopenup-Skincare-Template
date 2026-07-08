import {
    createWorkflow,
    WorkflowResponse,
    transform,
  } from "@shopenup/workflows-sdk"
  
  import {
    createAndCompleteReturnOrderWorkflow,
  } from "@shopenup/core-flows"
  
  export const createAndCompleteReturnOrderFixedWorkflowId =
    "create-and-complete-return-order-fixed"
  
export const createAndCompleteReturnOrderFixedWorkflow =
  createWorkflow(
    createAndCompleteReturnOrderFixedWorkflowId,
    function (input) {
      const workflowInput = transform(input, (data: any) => ({
        order_id: data.order_id,
        items: (data?.items ?? []).map((item: any) => ({
          id: item.id,
          quantity: item.quantity,
          ...(item.reason_id ? { reason_id: Array.isArray(item.reason_id) ? item.reason_id[0] : item.reason_id } : {}),
          ...(item.note ? { note: item.note } : {}),
        })),
        return_shipping: data.return_shipping,
        ...(data.location_id ? { location_id: data.location_id } : {}),
        ...(data.note ? { note: data.note } : {}),
        ...(data.receive_now !== undefined ? { receive_now: data.receive_now } : {}),
      }))

      const result = createAndCompleteReturnOrderWorkflow.runAsStep(workflowInput)

      return new WorkflowResponse(result)
    }
  )
  