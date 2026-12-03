import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
   
                                                                 
                                                                                      
                             
  
export const authenticate = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: authenticate.url(options),
    method: 'get',
})

authenticate.definition = {
    methods: ["get","post","head"],
    url: '/broadcasting/auth',
} satisfies RouteDefinition<["get","post","head"]>

   
                                                                 
                                                                                      
                             
  
authenticate.url = (options?: RouteQueryOptions) => {
    return authenticate.definition.url + queryParams(options)
}

   
                                                                 
                                                                                      
                             
  
authenticate.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: authenticate.url(options),
    method: 'get',
})

   
                                                                 
                                                                                      
                             
  
authenticate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: authenticate.url(options),
    method: 'post',
})

   
                                                                 
                                                                                      
                             
  
authenticate.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: authenticate.url(options),
    method: 'head',
})

   
                                                                 
                                                                                      
                             
  
const authenticateForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: authenticate.url(options),
    method: 'get',
})

   
                                                                 
                                                                                      
                             
  
authenticateForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: authenticate.url(options),
    method: 'get',
})

   
                                                                 
                                                                                      
                             
  
authenticateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: authenticate.url(options),
    method: 'post',
})

   
                                                                 
                                                                                      
                             
  
authenticateForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: authenticate.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

authenticate.form = authenticateForm

const BroadcastController = { authenticate }

export default BroadcastController