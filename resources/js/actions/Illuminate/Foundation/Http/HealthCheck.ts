import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
   
                                                        
                                                                                 
              
  
const HealthCheck = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: HealthCheck.url(options),
    method: 'get',
})

HealthCheck.definition = {
    methods: ["get","head"],
    url: '/up',
} satisfies RouteDefinition<["get","head"]>

   
                                                        
                                                                                 
              
  
HealthCheck.url = (options?: RouteQueryOptions) => {
    return HealthCheck.definition.url + queryParams(options)
}

   
                                                        
                                                                                 
              
  
HealthCheck.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: HealthCheck.url(options),
    method: 'get',
})

   
                                                        
                                                                                 
              
  
HealthCheck.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: HealthCheck.url(options),
    method: 'head',
})

   
                                                        
                                                                                 
              
  
const HealthCheckForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: HealthCheck.url(options),
    method: 'get',
})

   
                                                        
                                                                                 
              
  
HealthCheckForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: HealthCheck.url(options),
    method: 'get',
})

   
                                                        
                                                                                 
              
  
HealthCheckForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: HealthCheck.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

HealthCheck.form = HealthCheckForm

export default HealthCheck